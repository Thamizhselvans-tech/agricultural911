/**
 * Crop Schedule Generator
 * Generates a day-by-day farming schedule for common crops
 */

const cropSchedules = {
  peanut: [
    { day: 1, activity: 'Land Preparation', description: 'Plough and harrow the field to 15-20 cm depth. Apply basal fertilizers (FYM 5t/ha).' },
    { day: 3, activity: 'Seed Treatment', description: 'Treat seeds with Thiram 3g/kg + Rhizobium + PSB culture for better germination.' },
    { day: 5, activity: 'Sowing', description: 'Sow seeds at 30×10 cm spacing, 3-4 cm depth. Use 100-120 kg seeds/ha.' },
    { day: 10, activity: 'Gap Filling', description: 'Fill gaps where germination failed with pre-soaked seeds.' },
    { day: 15, activity: 'First Weeding', description: 'Manual weeding between rows. Apply pre-emergence herbicide if needed.' },
    { day: 20, activity: 'Thinning', description: 'Thin to one plant per hill if double germination occurred.' },
    { day: 25, activity: 'First Irrigation', description: 'Apply irrigation if rainfall is insufficient. Critical stage for pod initiation.' },
    { day: 30, activity: 'Second Weeding', description: 'Hand hoe inter-row spaces. Earth up around plants.' },
    { day: 35, activity: 'Fertilizer Application', description: 'Top dress with 25 kg N/ha + 25 kg K2O/ha.' },
    { day: 40, activity: 'Pest Monitoring', description: 'Scout for leaf miner, aphids, white grub. Apply Chlorpyrifos if pest count exceeds threshold.' },
    { day: 45, activity: 'Irrigation', description: 'Ensure adequate moisture during peg penetration and pod development.' },
    { day: 50, activity: 'Disease Check', description: 'Monitor for early leaf spot. Apply Mancozeb 0.2% if needed.' },
    { day: 55, activity: 'Gypsum Application', description: 'Apply gypsum 500 kg/ha around the root zone for calcium supply to pods.' },
    { day: 60, activity: 'Irrigation', description: 'Critical irrigation during pod filling stage.' },
    { day: 65, activity: 'Foliar Spray', description: 'Apply micronutrient mixture (Boron + Zinc) foliar spray.' },
    { day: 70, activity: 'Late Leaf Spot Control', description: 'Spray Propiconazole 0.1% if late leaf spot is observed.' },
    { day: 75, activity: 'Maturity Check', description: 'Check pod maturity by pulling sample plants. Shell should show dark inner color.' },
    { day: 80, activity: 'Withhold Irrigation', description: 'Stop irrigation 10 days before harvest to allow soil to dry.' },
    { day: 85, activity: 'Pre-harvest Inspection', description: 'Final pest and disease assessment. Arrange harvest machinery/labor.' },
    { day: 90, activity: 'Harvesting', description: 'Harvest when 70-75% pods show mature color. Windrow and dry for 3-4 days before threshing.' },
  ],
  wheat: [
    { day: 1, activity: 'Land Preparation', description: 'Deep ploughing + 2 harrowings. Apply 10 t/ha FYM. Level the field.' },
    { day: 3, activity: 'Seed Treatment', description: 'Treat with Vitavax 2g/kg against bunts and smuts. Treat with Bavistin 1g/kg.' },
    { day: 5, activity: 'Sowing', description: 'Sow at 20×5 cm, 4-5 cm depth. Seed rate 100-125 kg/ha for irrigated, 125-150 kg/ha for rainfed.' },
    { day: 21, activity: 'First Irrigation (Crown Root)', description: 'First irrigation at 20-21 DAS. Critical for crown root initiation.' },
    { day: 25, activity: 'Weed Control', description: 'Apply 2,4-D sodium salt 1 kg/ha or Isoproturon 1 kg/ha for weed control.' },
    { day: 35, activity: 'Fertilizer Top Dress', description: 'Apply remaining 50% N dose at first irrigation stage.' },
    { day: 42, activity: 'Second Irrigation (Tillering)', description: 'Irrigation at active tillering stage.' },
    { day: 55, activity: 'Third Irrigation (Jointing)', description: 'Irrigation at jointing stage. Most critical period.' },
    { day: 65, activity: 'Fourth Irrigation (Boot)', description: 'Irrigation at boot leaf stage.' },
    { day: 70, activity: 'Disease Monitoring', description: 'Monitor for yellow rust, brown rust. Apply Propiconazole 0.1% if rust spotted.' },
    { day: 75, activity: 'Fifth Irrigation (Heading)', description: 'Irrigation at heading/flowering. Do not flood.' },
    { day: 85, activity: 'Sixth Irrigation (Grain Filling)', description: 'Irrigation during early grain filling (milky stage).' },
    { day: 100, activity: 'Withhold Irrigation', description: 'Stop irrigation when grains are in dough stage.' },
    { day: 110, activity: 'Maturity Assessment', description: 'Grains are hard, straw is golden yellow. Moisture content 14-16%.' },
    { day: 115, activity: 'Harvesting', description: 'Harvest mechanically with combine harvester. Thresh and clean immediately.' },
    { day: 120, activity: 'Post-harvest Storage', description: 'Dry grain to 12% moisture. Store in moisture-proof bags/silos.' },
  ],
  rice: [
    { day: 1, activity: 'Nursery Preparation', description: 'Prepare raised nursery beds (10m × 1m). Sow pre-soaked seeds at 50g/m².' },
    { day: 10, activity: 'Nursery Management', description: 'Thin seedlings, apply urea 1g/L foliar spray. Control nursery pests.' },
    { day: 21, activity: 'Main Field Preparation', description: 'Flood field, puddle with tractor. Level precisely for uniform water distribution.' },
    { day: 25, activity: 'Basal Fertilizer', description: 'Apply FYM + P + K basal dose before final puddling. Incorporate well.' },
    { day: 28, activity: 'Transplanting', description: 'Transplant 25-day-old seedlings at 20×15 cm spacing, 2-3 seedlings/hill.' },
    { day: 35, activity: 'Gap Filling', description: 'Fill gaps within 7 days of transplanting with nursery seedlings.' },
    { day: 40, activity: 'Weed Management', description: 'Drain water, apply Butachlor 5% granules at 25 kg/ha, re-flood after 3 days.' },
    { day: 45, activity: 'First Top Dressing', description: 'Apply 25% N dose at active tillering stage. Maintain 2-3 cm water level.' },
    { day: 55, activity: 'Pest Scouting', description: 'Check for brown plant hopper, stem borer, leaf folder. Apply Chlorantraniliprole if needed.' },
    { day: 65, activity: 'Second Top Dressing', description: 'Apply 25% N at panicle initiation stage (PI).' },
    { day: 70, activity: 'Water Management', description: 'Saturate soil at PI stage. Alternate wetting and drying (AWD) technique.' },
    { day: 80, activity: 'Blast Disease Check', description: 'Monitor for neck blast at panicle emergence. Apply Tricyclazole 0.06% if needed.' },
    { day: 90, activity: 'Grain Filling Irrigation', description: 'Maintain shallow water during grain filling for maximum yield.' },
    { day: 100, activity: 'Maturity Monitoring', description: '80-85% grains golden yellow. Drain field 10 days before harvest.' },
    { day: 110, activity: 'Harvesting', description: 'Harvest at 20-22% grain moisture. Thresh within 24 hours to avoid losses.' },
    { day: 115, activity: 'Drying & Storage', description: 'Sun dry or mechanically dry to 14% moisture. Store in clean godown.' },
  ],
  cotton: [
    { day: 1, activity: 'Land Preparation', description: 'Deep summer ploughing (30 cm). Apply 25 t/ha FYM. Form ridges and furrows.' },
    { day: 5, activity: 'Seed Treatment', description: 'Treat with Imidacloprid 70WS 7g/kg + Carbendazim 2g/kg before sowing.' },
    { day: 7, activity: 'Sowing', description: 'Sow at 90×60 cm spacing in rows. 2-3 seeds per hill, 3-4 cm deep. Seed rate 2.5 kg/ha Bt cotton.' },
    { day: 15, activity: 'Gap Filling & Thinning', description: 'Thin to one plant per hill. Fill gaps with pre-germinated seeds.' },
    { day: 25, activity: 'First Weeding', description: 'Inter-row cultivation with tractor hoe. Manual weeding within rows.' },
    { day: 35, activity: 'Fertilizer Application', description: 'Apply full dose of P & K + 1/3 N as basal. Use fertilizer drill.' },
    { day: 40, activity: 'Irrigation', description: 'First irrigation if rainfall less than 50mm. Don\'t waterlog.' },
    { day: 50, activity: 'Second Top Dressing', description: 'Apply 1/3 N at squaring stage (50 DAS).' },
    { day: 60, activity: 'Pest Management', description: 'Scout for bollworms, whitefly, mites. Release Chrysoperla 50,000/ha for biocontrol.' },
    { day: 70, activity: 'Flowering Stage Irrigation', description: 'Critical irrigation at first flowering. Apply 2% urea foliar spray.' },
    { day: 80, activity: 'Third Top Dressing', description: 'Apply remaining 1/3 N at boll development stage.' },
    { day: 90, activity: 'Boll Weevil Monitoring', description: 'Erect 5 pheromone traps/ha. Apply Spinosad if weevil count exceeds 5/trap/day.' },
    { day: 100, activity: 'Growth Regulator', description: 'Apply Mepiquat Chloride 5% @ 250mL/ha to control excess vegetative growth.' },
    { day: 120, activity: 'Defoliation (if needed)', description: 'Apply Ethephon 39% SL @ 1L/ha 3-4 weeks before machine harvest.' },
    { day: 150, activity: 'First Picking', description: 'Pick when 50-60% bolls are open. Pick in morning hours for best quality fiber.' },
    { day: 165, activity: 'Second Picking', description: 'Pick remaining open bolls. Grade and pack separately.' },
    { day: 180, activity: 'Final Picking & Field Clearing', description: 'Final harvest. Uproot and destroy crop residues to break pest cycle.' },
  ],
  tomato: [
    { day: 1, activity: 'Nursery Preparation', description: 'Prepare raised nursery beds with coco peat + soil + FYM (1:1:1). Sow seeds.' },
    { day: 15, activity: 'Seedling Management', description: 'Thin to 5 cm spacing. Apply fungicide drench (Mancozeb) to prevent damping-off.' },
    { day: 25, activity: 'Main Field Preparation', description: 'Raise beds 30 cm high, 120 cm wide. Apply FYM 25 t/ha. Install drip irrigation.' },
    { day: 30, activity: 'Transplanting', description: 'Transplant 25-30 day old seedlings at 60×45 cm spacing. Irrigate immediately.' },
    { day: 35, activity: 'Establishment Irrigation', description: 'Daily light irrigation for first week after transplanting.' },
    { day: 40, activity: 'Weed Control', description: 'Manual weeding. Mulch with black polythene for moisture conservation and weed control.' },
    { day: 45, activity: 'Staking & Training', description: 'Provide bamboo stakes 1.5m tall. Tie main stem. Prune suckers below first flower cluster.' },
    { day: 50, activity: 'First Fertigation', description: 'Apply 19:19:19 NPK 5g/L through drip. Begin fertigation schedule.' },
    { day: 55, activity: 'Pest Management', description: 'Monitor for fruit borer, aphids, whitefly. Apply Yellow sticky traps 10/acre.' },
    { day: 60, activity: 'Disease Prevention', description: 'Spray Copper oxychloride 0.3% as preventive against early blight, late blight.' },
    { day: 65, activity: 'Calcium Boron Spray', description: 'Foliar spray of Calcium nitrate 1% + Borax 0.2% to prevent BER (blossom end rot).' },
    { day: 70, activity: 'Fruit Set Stage Fertigation', description: 'Switch to high-K fertilizer (0:0:50) at 5g/L for fruit development.' },
    { day: 75, activity: 'First Harvest', description: 'Harvest at breaker stage (green-pink transition) for transport markets.' },
    { day: 80, activity: 'Continued Harvest', description: 'Harvest every 2-3 days. Grade by size and maturity.' },
    { day: 90, activity: 'Final Harvest & Field Clearing', description: 'Complete harvest. Apply lime to soil before next crop.' },
  ],
  sugarcane: [
    { day: 1, activity: 'Land Preparation', description: 'Deep ploughing 30-45 cm. Sub-soiling if needed. Form furrows 90 cm apart.' },
    { day: 5, activity: 'Sett Treatment', description: 'Treat 2-3 budded setts with Carbendazim 0.1% + Chlorpyrifos 0.1% for 15 minutes.' },
    { day: 7, activity: 'Planting', description: 'Plant setts end-to-end in furrows, eyes facing sideways. Cover with 5 cm soil.' },
    { day: 15, activity: 'Gap Filling', description: 'Fill gaps with healthy setts or ratoon pieces.' },
    { day: 20, activity: 'First Irrigation', description: 'First irrigation if no rain. Use furrow/drip irrigation.' },
    { day: 30, activity: 'Weed Control', description: 'Apply Atrazine 2 kg/ha post-emergence. Manual weeding in rows.' },
    { day: 45, activity: 'First Earthing Up', description: 'Fill soil into furrow around stalks to prevent lodging.' },
    { day: 60, activity: 'First Top Dressing', description: 'Apply 50 kg N/ha + 50 kg K2O/ha at tillering stage.' },
    { day: 90, activity: 'Second Earthing Up', description: 'Form ridges 30 cm high around stalks.' },
    { day: 100, activity: 'Second Top Dressing', description: 'Apply 50 kg N/ha at grand growth period. Irrigate immediately.' },
    { day: 150, activity: 'Trash Mulching', description: 'Apply crop trash as mulch to conserve moisture and suppress weeds.' },
    { day: 200, activity: 'Pest Monitoring', description: 'Check for top borer, early shoot borer. Release Trichogramma cards 50,000/ha/week.' },
    { day: 270, activity: 'Pre-harvest Detrashing', description: 'Remove dry leaves from stalks 3-4 weeks before harvest for easy cutting.' },
    { day: 330, activity: 'Ripening Promotion', description: 'Apply Ethephon 39% SL 0.5L/ha to improve sugar content if needed.' },
    { day: 360, activity: 'Harvesting', description: 'Harvest at 12-18 months. Cut at ground level. Mill within 24-36 hours.' },
  ],
};

/**
 * Get schedule for a crop by name
 * @param {string} cropName - Name of the crop
 * @param {Date} plantingDate - Planting start date
 * @returns {Array} Array of schedule items with dates
 */
function generateCropSchedule(cropName, plantingDate) {
  const normalizedName = cropName.toLowerCase().trim();

  // Try exact match first
  let templateSchedule = cropSchedules[normalizedName];

  // Fuzzy matching for common crops
  if (!templateSchedule) {
    const cropAliases = {
      groundnut: 'peanut',
      mungfali: 'peanut',
      gehun: 'wheat',
      dhaan: 'rice',
      paddy: 'rice',
      kapas: 'cotton',
      tamatar: 'tomato',
      ganna: 'sugarcane',
    };
    const alias = cropAliases[normalizedName];
    if (alias) templateSchedule = cropSchedules[alias];
  }

  // Default generic schedule if crop not found
  if (!templateSchedule) {
    templateSchedule = generateGenericSchedule(cropName);
  }

  const startDate = new Date(plantingDate);

  return templateSchedule.map((item, index) => {
    const scheduledDate = new Date(startDate);
    scheduledDate.setDate(startDate.getDate() + item.day - 1);

    return {
      ...item,
      week: Math.ceil(item.day / 7),
      scheduledDate,
      completed: false,
      completedDate: null,
      notes: '',
    };
  });
}

/**
 * Generate a generic 90-day schedule for unknown crops
 */
function generateGenericSchedule(cropName) {
  return [
    { day: 1, activity: 'Land Preparation', description: `Prepare land for ${cropName} cultivation. Plough and add organic matter.` },
    { day: 3, activity: 'Seed/Seedling Treatment', description: 'Treat planting material with recommended fungicide and insecticide.' },
    { day: 5, activity: 'Planting', description: `Plant ${cropName} at recommended spacing and depth.` },
    { day: 10, activity: 'Gap Filling', description: 'Fill gaps where germination/establishment failed.' },
    { day: 15, activity: 'First Weeding', description: 'Remove weeds manually or apply herbicide.' },
    { day: 20, activity: 'First Irrigation', description: 'Apply irrigation based on soil moisture and crop needs.' },
    { day: 25, activity: 'Fertilizer Application', description: 'Apply recommended NPK fertilizer dose.' },
    { day: 30, activity: 'Pest Scouting', description: 'Monitor for early pest and disease symptoms.' },
    { day: 40, activity: 'Second Weeding', description: 'Second weeding and inter-cultivation.' },
    { day: 50, activity: 'Growth Stage Monitoring', description: 'Assess crop growth. Apply foliar sprays if needed.' },
    { day: 60, activity: 'Disease Management', description: 'Preventive fungicide spray if disease pressure observed.' },
    { day: 70, activity: 'Maturity Assessment', description: 'Begin monitoring for maturity indicators.' },
    { day: 80, activity: 'Pre-harvest Preparation', description: 'Arrange harvest equipment and labor. Stop irrigation.' },
    { day: 90, activity: 'Harvesting', description: `Harvest ${cropName} at optimum maturity for maximum yield and quality.` },
  ];
}

/**
 * Get list of supported crops
 */
function getSupportedCrops() {
  return Object.keys(cropSchedules);
}

module.exports = {
  generateCropSchedule,
  getSupportedCrops,
  cropSchedules,
};
