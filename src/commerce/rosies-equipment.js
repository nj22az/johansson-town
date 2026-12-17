import catalog from '../../assets/models/laundry/johansson-equipment.json' with {type:'json'};

// The cabinet numbers belong to stations. The JH codes identify equipment
// models, and never replace the saved wash game's own machine IDs.
export const ROSIES_EQUIPMENT=Object.freeze(catalog.equipment.map(({sku,name,stations,size_mm_wdh,facts,notes})=>Object.freeze({
 sku,name,stations:Object.freeze(stations),size:Object.freeze(size_mm_wdh),facts:Object.freeze(facts),notes,
})));
export const rosiesEquipmentText=({name,stations,size,facts,notes})=>[
 name,
 ...(stations.length?['Cabinet stations '+stations.join(', ')]:[]),
 'Width × depth × height: '+size.join(' × ')+' mm',
 ...facts,
 notes,
 'Fictional Johansson World equipment. The wash menu shows actual in-game prices and cycles.',
].join('\n');
