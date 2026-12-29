"""Writes the icon and the version details of GalaxyUART.exe in ressources_windows_amd64.syso.
"go build" adds that file to the program by itself. No other tool is needed."""
import pathlib, re, struct

HERE = pathlib.Path(__file__).parent
VERSION = re.search(r'const VERSION="([^"]+)"', (HERE / "../src/app.js").read_text(encoding="utf-8")).group(1)
num = ([int(x) for x in re.findall(r"\d+", VERSION)] + [0] * 4)[:4]


def pad(b, n=4):
    return b + b"\0" * (-len(b) % n)


def block(key, value=b"", text=False, kids=b""):
    head = pad(struct.pack("<HHH", 0, len(value) // 2 if text else len(value), 1 if text else 0) + (key + "\0").encode("utf-16le"))
    b = head + value
    if kids:
        b = pad(b) + kids
    return struct.pack("<H", len(b)) + b[2:]


def version_info():
    fixed = struct.pack("<13I", 0xFEEF04BD, 0x10000, num[0] << 16 | num[1], num[2] << 16 | num[3], num[0] << 16 | num[1], num[2] << 16 | num[3], 0x3F, 0, 0x40004, 1, 0, 0, 0)
    texts = {
        "CompanyName": "Haroun Khdaidi - Galaxyphone",
        "FileDescription": "Galaxy UART Pro",
        "FileVersion": VERSION,
        "InternalName": "GalaxyUART",
        "LegalCopyright": "Haroun Khdaidi. GPL v3, free software.",
        "OriginalFilename": "GalaxyUART.exe",
        "ProductName": "Galaxy UART Pro",
        "ProductVersion": VERSION,
    }
    kids = b"".join(pad(block(k, (v + "\0").encode("utf-16le"), True)) for k, v in texts.items())
    strings = block("StringFileInfo", text=True, kids=block("040904B0", text=True, kids=kids))
    var = block("VarFileInfo", text=True, kids=block("Translation", struct.pack("<HH", 0x409, 0x4B0)))
    return block("VS_VERSION_INFO", fixed, kids=pad(strings) + var)


ico = (HERE / "../icons/icon.ico").read_bytes()
count = struct.unpack_from("<H", ico, 4)[0]
icons, group = {}, struct.pack("<HHH", 0, 1, count)
for i in range(count):
    w, h, c, r, planes, bits, size, off = struct.unpack_from("<BBBBHHII", ico, 6 + 16 * i)
    icons[i + 1] = ico[off:off + size]
    group += struct.pack("<BBBBHHIH", w, h, c, r, planes or 1, bits or 32, size, i + 1)
tree = {3: icons, 14: {1: group}, 16: {1: version_info()}}  # icons, icon group, version

# directory: type > id > language, then one 16-byte entry for each file, then the files
leaves = [(t, i, tree[t][i]) for t in sorted(tree) for i in sorted(tree[t])]
size1 = 16 + 8 * len(tree)
size2 = sum(16 + 8 * len(tree[t]) for t in tree)
entries = size1 + size2 + 24 * len(leaves)
directory = lambda n: struct.pack("<IIHHHH", 0, 0, 0, 0, 0, n)
one, two, three, info, data, relocs = directory(len(tree)), b"", b"", b"", b"", []
start = entries + 16 * len(leaves)
start += -start % 8
k = 0
for t in sorted(tree):
    one += struct.pack("<II", t, 0x80000000 | (size1 + len(two)))
    two += directory(len(tree[t]))
    for i in sorted(tree[t]):
        two += struct.pack("<II", i, 0x80000000 | (size1 + size2 + 24 * k))
        three += directory(1) + struct.pack("<II", 0x409, entries + 16 * k)
        relocs.append(entries + 16 * k)
        info += struct.pack("<IIII", start + len(data), len(tree[t][i]), 0, 0)
        data += pad(tree[t][i], 8)
        k += 1
raw = pad(one + two + three + info, 8) + data
assert len(raw) == start + len(data)

rel = b"".join(struct.pack("<IIH", r, 0, 3) for r in relocs)  # address of each file, filled in by the linker
sym = struct.pack("<8sIhHBB", b".rsrc", 0, 1, 0, 3, 0) + struct.pack("<I", 4)
head = struct.pack("<HHIIIHH", 0x8664, 1, 0, 60 + len(raw) + len(rel), 1, 0, 4)
sect = struct.pack("<8sIIIIIIHHI", b".rsrc", 0, 0, len(raw), 60, 60 + len(raw), 0, len(relocs), 0, 0x40000040)
(HERE / "ressources_windows_amd64.syso").write_bytes(head + sect + raw + rel + sym)
print("icon and version", VERSION, len(raw), "bytes")
