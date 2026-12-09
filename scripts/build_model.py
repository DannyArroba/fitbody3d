"""Build the original FitBody3D mannequin meshes from sculpted cross-sections."""

import base64
from pathlib import Path
from struct import pack

import numpy as np
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes


STEP = 0.019
ORIGIN = np.array([-1.31, -0.12, -0.66])
X, Y, Z = np.ogrid[
    ORIGIN[0]:1.32:STEP, ORIGIN[1]:4.04:STEP, ORIGIN[2]:0.78:STEP
]


def loft(rows, x_axis):
    """Each row specifies height, horizontal center, depth center and two radii."""
    height, cx, cz, rx, rz = np.array(rows).T
    level = np.clip(Y, height[0], height[-1])
    center_x, center_z, radius_x, radius_z = [
        PchipInterpolator(height, column)(level) for column in (cx, cz, rx, rz)
    ]
    radial = np.hypot((x_axis - center_x) / radius_x, (Z - center_z) / radius_z)
    return np.maximum((radial - 1) * np.minimum(radius_x, radius_z),
                      np.maximum(height[0] - Y, Y - height[-1]))


def ellipsoid(x_axis, center, radii, tilt=0):
    x, y, z = [axis - value for axis, value in zip((x_axis, Y, Z), center)]
    c, s = np.cos(tilt), np.sin(tilt)
    lx, ly = c * x + s * y, -s * x + c * y
    return (np.sqrt((lx / radii[0]) ** 2 + (ly / radii[1]) ** 2
                    + (z / radii[2]) ** 2) - 1) * min(radii)


def blend(a, b, radius):
    overlap = np.maximum(radius - np.abs(a - b), 0)
    return np.minimum(a, b) - overlap ** 2 / (4 * radius)


def sculpt(female):
    body_x, arm_x = X, X
    if female:
        # Narrower shoulder and waist sections, with more width around the hips.
        profile = PchipInterpolator(
            [0, .8, 1.25, 1.65, 1.91, 2.09, 2.27, 2.43, 2.62, 2.98, 3.30, 3.60, 4.1],
            [.92, .92, .98, 1.04, 1.10, 1.04, .87, .85, .85, .85, .87, .95, .95],
        )
        body_x = X / profile(np.clip(Y, 0, 4.1))
        arm_x = X / .85

    torso = loft([
        (1.62, 0, -.035, .015, .020), (1.77, 0, -.025, .353, .220),
        (1.95, 0, -.025, .454, .274), (2.09, 0, -.015, .412, .245),
        (2.27, 0, -.028, .365, .216), (2.43, 0, -.02, .394, .231),
        (2.61, 0, -.01, .466, .253), (2.78, 0, .002, .508, .272),
        (2.94, 0, -.025, .546, .246), (3.08, 0, -.018, .424, .192),
        (3.18, 0, -.028, .257, .155), (3.24, 0, -.030, .012, .012),
    ], body_x)
    neck = loft([
        (3.03, 0, -.028, .15, .125), (3.13, 0, -.033, .193, .145),
        (3.29, 0, -.03, .137, .123), (3.43, 0, -.011, .130, .119),
        (3.50, 0, .025, .055, .064),
    ], body_x)
    head = loft([
        (3.34, 0, .072, .028, .030), (3.39, 0, .074, .111, .105),
        (3.48, 0, .034, .177, .168), (3.59, 0, .011, .202, .192),
        (3.71, 0, .006, .209, .209), (3.82, 0, -.008, .185, .184),
        (3.89, 0, -.018, .119, .126), (3.92, 0, -.016, .069, .075),
        (3.931, 0, -.014, .033, .037), (3.936, 0, -.013, .006, .007),
    ], body_x)
    shape = blend(blend(torso, neck, .11), head, .065)

    for side in (-1, 1):
        arm = loft([
            (1.66, side*.85, .090, .013, .016), (1.71, side*.856, .075, .063, .040),
            (1.82, side*.850, .050, .087, .056), (1.94, side*.811, .021, .071, .055),
            (2.09, side*.790, .009, .078, .077), (2.24, side*.760, -.022, .108, .104),
            (2.39, side*.720, -.047, .117, .112), (2.48, side*.695, -.055, .105, .104),
            (2.63, side*.653, -.026, .137, .126), (2.78, side*.606, -.014, .153, .148),
            (2.92, side*.560, -.016, .164, .167), (3.03, side*.516, -.023, .103, .115),
            (3.08, side*.455, -.018, .019, .034),
        ], arm_x)
        thumb = ellipsoid(arm_x, (side*.766, 1.811, .079), (.037, .102, .038), -side*.38)
        leg = loft([
            (.027, side*.259, .090, .017, .083), (.061, side*.253, .104, .121, .237),
            (.125, side*.247, .094, .122, .226), (.215, side*.246, -.013, .095, .128),
            (.331, side*.246, -.046, .077, .087), (.445, side*.251, -.071, .086, .104),
            (.641, side*.254, -.092, .128, .145), (.805, side*.250, -.107, .149, .158),
            (.938, side*.241, -.066, .131, .139), (1.061, side*.248, -.015, .127, .130),
            (1.184, side*.251, -.026, .138, .143), (1.343, side*.249, -.028, .163, .177),
            (1.528, side*.244, -.042, .190, .221), (1.698, side*.233, -.055, .226, .246),
            (1.843, side*.226, -.065, .222, .229), (1.983, side*.207, -.052, .174, .186),
            (2.078, side*.180, -.043, .030, .040),
        ], body_x)
        if female:
            chest = ellipsoid(body_x, (side * .208, 2.73, .171), (.257, .180, .213), side * .10)
        else:
            chest = ellipsoid(body_x, (side * .236, 2.846, .156), (.277, .170, .134), side * .12)
        glute = ellipsoid(body_x, (side*.215, 1.815, -.163), (.226, .240, .162), -side*.16)
        for feature, radius in [(blend(arm, thumb, .033), .077), (leg, .062),
                                (chest, .070 if female else .062), (glute, .061)]:
            shape = blend(shape, feature, radius)

    return shape


def save_mesh(female, filename, variable):
    vertices, faces, normals, _ = marching_cubes(
        sculpt(female), 0, spacing=(STEP,) * 3, gradient_direction="ascent", allow_degenerate=False
    )
    vertices += ORIGIN
    if len(vertices) > 65535:
        raise ValueError("The viewer uses 16-bit vertex indices.")

    # Keep the mesh quantized and embedded so the project also opens from a local file.
    positions = np.rint(vertices * 4096).astype("<i2")
    # The field is negative inside. Use its outward gradient for lighting.
    normals = np.rint(-normals * 127).astype("i1")
    faces = faces.astype("<u2")
    payload = pack("<II", len(vertices), faces.size) + positions.tobytes() + normals.tobytes() + faces.tobytes()
    data = base64.b64encode(payload).decode("ascii")
    target = Path(__file__).resolve().parents[1] / "assets" / filename
    target.write_text(f"// Generated by scripts/build_model.py.\nwindow.{variable} =\n  " +
                      " +\n  ".join(f'"{data[i:i+120]}"' for i in range(0, len(data), 120)) + ";\n",
                      encoding="ascii")
    print(f"{filename}: {len(vertices):,} vertices, {len(faces):,} triangles")

if __name__ == "__main__":
    save_mesh(False, "model-data.js", "fitBodyMeshData")
    save_mesh(True, "model-data-female.js", "fitBodyFemaleMeshData")
