export const TOP_30_EXPRESS_HUBS = [
  { pincode: '562110', area: 'Devanahalli', city: 'Bengaluru', state: 'Karnataka', address: 'Devanahalli Industrial Area, Bengaluru Rural, Karnataka 562110' },
  { pincode: '561203', area: 'Doddaballapur', city: 'Bengaluru', state: 'Karnataka', address: 'Doddaballapur Industrial Area, Bengaluru Rural, Karnataka 561203' },
  { pincode: '509228', area: 'Kothur', city: 'Hyderabad', state: 'Telangana', address: 'Kothur Industrial Area, Rangareddy, Telangana 509228' },
  { pincode: '501401', area: 'Medchal', city: 'Hyderabad', state: 'Telangana', address: 'Medchal Industrial Area, Medchal–Malkajgiri, Telangana 501401' },
  { pincode: '602105', area: 'Oragadam', city: 'Chennai', state: 'Tamil Nadu', address: 'Oragadam Industrial Corridor, Kanchipuram, Tamil Nadu 602105' },
  { pincode: '603209', area: 'Maraimalai Nagar', city: 'Chennai', state: 'Tamil Nadu', address: 'Maraimalai Nagar, Chengalpattu, Tamil Nadu 603209' },
  { pincode: '410208', area: 'Taloja', city: 'Mumbai', state: 'Maharashtra', address: 'Taloja MIDC, Navi Mumbai, Maharashtra 410208' },
  { pincode: '410206', area: 'Panvel', city: 'Mumbai', state: 'Maharashtra', address: 'Panvel Industrial Area, Raigad, Maharashtra 410206' },
  { pincode: '412220', area: 'Ranjangaon', city: 'Pune', state: 'Maharashtra', address: 'Ranjangaon MIDC, Pune, Maharashtra 412220' },
  { pincode: '410507', area: 'Talegaon', city: 'Pune', state: 'Maharashtra', address: 'Talegaon MIDC, Pune, Maharashtra 410507' },
  { pincode: '122050', area: 'Manesar', city: 'Delhi NCR', state: 'Haryana', address: 'IMT Manesar, Gurugram, Haryana 122050' },
  { pincode: '131028', area: 'Kundli', city: 'Delhi NCR', state: 'Haryana', address: 'Kundli Industrial Area, Sonipat, Haryana 131028' },
  { pincode: '124507', area: 'Bahadurgarh', city: 'Delhi NCR', state: 'Haryana', address: 'Bahadurgarh Industrial Area, Jhajjar, Haryana 124507' },
  { pincode: '201310', area: 'Greater Noida', city: 'Delhi NCR', state: 'Uttar Pradesh', address: 'Ecotech Industrial Area, Greater Noida, Uttar Pradesh 201310' },
  { pincode: '711315', area: 'Uluberia', city: 'Kolkata', state: 'West Bengal', address: 'Uluberia Industrial Growth Centre, Howrah, West Bengal 711315' },
  { pincode: '721301', area: 'Kharagpur', city: 'Kolkata', state: 'West Bengal', address: 'Vidyasagar Industrial Park, Kharagpur, West Bengal 721301' },
  { pincode: '382213', area: 'Changodar', city: 'Ahmedabad', state: 'Gujarat', address: 'Changodar Industrial Area, Ahmedabad, Gujarat 382213' },
  { pincode: '382220', area: 'Bavla', city: 'Ahmedabad', state: 'Gujarat', address: 'Bavla Industrial Estate, Ahmedabad, Gujarat 382220' },
  { pincode: '394230', area: 'Sachin GIDC', city: 'Surat', state: 'Gujarat', address: 'Sachin GIDC, Surat, Gujarat 394230' },
  { pincode: '390010', area: 'Makarpura', city: 'Vadodara', state: 'Gujarat', address: 'Makarpura GIDC, Vadodara, Gujarat 390010' },
  { pincode: '302013', area: 'VKI Area', city: 'Jaipur', state: 'Rajasthan', address: 'Vishwakarma Industrial Area, Jaipur, Rajasthan 302013' },
  { pincode: '302037', area: 'Mahindra SEZ', city: 'Jaipur', state: 'Rajasthan', address: 'Mahindra World City, Jaipur, Rajasthan 302037' },
  { pincode: '226008', area: 'Sarojini Nagar', city: 'Lucknow', state: 'Uttar Pradesh', address: 'Sarojini Nagar Industrial Area, Lucknow, Uttar Pradesh 226008' },
  { pincode: '208020', area: 'Panki', city: 'Kanpur', state: 'Uttar Pradesh', address: 'Panki Industrial Area, Kanpur, Uttar Pradesh 208020' },
  { pincode: '454775', area: 'Pithampur', city: 'Indore', state: 'Madhya Pradesh', address: 'Pithampur Industrial Area, Dhar District, Madhya Pradesh 454775' },
  { pincode: '462046', area: 'Mandideep', city: 'Bhopal', state: 'Madhya Pradesh', address: 'Mandideep Industrial Area, Raisen, Madhya Pradesh 462046' },
  { pincode: '683104', area: 'Kalamassery', city: 'Kochi', state: 'Kerala', address: 'Kalamassery Industrial Area, Ernakulam, Kerala 683104' },
  { pincode: '641021', area: 'SIDCO Kurichi', city: 'Coimbatore', state: 'Tamil Nadu', address: 'SIDCO Industrial Estate, Kurichi, Coimbatore, Tamil Nadu 641021' },
  { pincode: '751010', area: 'Mancheswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Mancheswar Industrial Estate, Bhubaneswar, Odisha 751010' },
  { pincode: '441108', area: 'MIHAN', city: 'Nagpur', state: 'Maharashtra', address: 'MIHAN SEZ, Nagpur, Maharashtra 441108' }
]

// Backward compatibility alias
export const SERVICEABLE_LOCATIONS = TOP_30_EXPRESS_HUBS

export function checkPincodeServiceability(pincode) {
  if (!pincode) return { isAvailable: false, message: 'Please enter a valid 6-digit pincode.' }
  const clean = pincode.toString().trim()
  
  if (!/^\d{6}$/.test(clean)) {
    return { isAvailable: false, message: 'Please enter a valid 6-digit Indian Pincode.' }
  }

  const expressHub = TOP_30_EXPRESS_HUBS.find(loc => loc.pincode === clean)
  
  if (expressHub) {
    return {
      isAvailable: true,
      isExpress: true,
      location: expressHub,
      message: `⚡ Superfast 1–2 Day Express Delivery Available! Priority shipping to ${expressHub.area}, ${expressHub.city} (${expressHub.pincode}).`
    }
  }

  return {
    isAvailable: true,
    isExpress: false,
    message: `🚚 Delivery Available across All Over India! Standard delivery to Pincode ${clean} in 4–6 Business Days.`
  }
}
