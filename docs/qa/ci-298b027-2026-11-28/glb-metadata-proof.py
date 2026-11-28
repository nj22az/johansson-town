from pathlib import Path
import struct,json,hashlib,subprocess
root=Path('/workspace/nj22az.github.io/johansson-town')
relative='assets/models/ferry-engine-room/minato-engine-room-h1-f2.glb'
data=(root/relative).read_bytes()
json_size,chunk_type=struct.unpack_from('<II',data,12)
gltf=json.loads(data[20:20+json_size])
primitives=[]
for mesh in gltf['meshes']:
    for primitive in mesh['primitives']:
        accessor=gltf['accessors'][primitive['indices']] if 'indices' in primitive else gltf['accessors'][primitive['attributes']['POSITION']]
        primitives.append({'mesh':mesh.get('name'),'triangles':accessor['count']//3})
published=subprocess.check_output(['git','show','298b027:'+relative],cwd=root)
line=subprocess.check_output(['git','blame','-L','34,34','--','tools/ferry-exploration-check.mjs'],cwd=root,text=True).strip()
proof={'file':relative,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'primitiveCounts':primitives,'totalTriangles':sum(p['triangles'] for p in primitives),'published298b027ByteIdentical':published==data,'currentHead':subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(),'currentExactAssertionBlame':line}
print(json.dumps(proof,indent=2))
