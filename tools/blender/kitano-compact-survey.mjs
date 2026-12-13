import {writeFileSync} from 'node:fs';
import {kitanoTerrainGeometry,TROPIC_OUTLINE,TROPIC_TRAILS,TROPIC_PLACES} from '../../src/world/tropical-island.js';
const g=kitanoTerrainGeometry();
const array=values=>Array.from(values,v=>Number(v.toFixed(5)));
writeFileSync(process.argv[2],JSON.stringify({xyz:array(g.attributes.position.array),rgb:array(g.attributes.color.array),
 triangles:Array.from(g.index.array),shore:TROPIC_OUTLINE,trails:TROPIC_TRAILS,places:TROPIC_PLACES}));
