import { Citizen, Product, QuotaRules, ShopLocation, Transaction } from "../types";

export const QUOTA_RULES: QuotaRules = {
  minAge: 21,
  dailyLimit: 1,
  weeklyLimit: 6
};

export const PRODUCTS: Product[] = [
  { id: "W750", label: "Whisky 750ml", emoji: "🥃", category: "spirits" },
  { id: "B750", label: "Brandy 750ml", emoji: "🥃", category: "spirits" },
  { id: "R750", label: "Rum 750ml", emoji: "🥃", category: "spirits" },
  { id: "BE650", label: "Beer 650ml", emoji: "🍺", category: "beer" },
  { id: "WI750", label: "Wine 750ml", emoji: "🍷", category: "wine" },
  { id: "B375", label: "Brandy 375ml", emoji: "🥃", category: "spirits" }
];

export const SHOP_LOCATIONS: ShopLocation[] = [
  { id: "TN-CB-1042", name: "Gandhipuram TASMAC", district: "Coimbatore", lat: 11.0168, lng: 76.9558 },
  { id: "TN-CB-1089", name: "RS Puram TASMAC", district: "Coimbatore", lat: 11.0018, lng: 76.9628 },
  { id: "TN-CB-1101", name: "Peelamedu TASMAC", district: "Coimbatore", lat: 11.0270, lng: 77.0270 }
];

const generateHistory = (daysAgo: number[], count: number = 1): Transaction[] => {
  const result: Transaction[] = [];
  daysAgo.forEach((day) => {
    for (let i = 0; i < count; i++) {
      const d = new Date();
      d.setDate(d.getDate() - day);
      const hour = 10 + Math.floor(Math.random() * 11);
      const min = Math.floor(Math.random() * 60).toString().padStart(2, '0');
      const txnId = `TN-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
      result.push({
        id: `TX-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        txnId: txnId,
        date: d.toISOString().split('T')[0],
        time: `${hour}:${min}:00`,
        shopId: "TN-CB-1042",
        shopName: "Gandhipuram TASMAC",
        productId: "W750",
        productName: "Whisky 750ml",
        status: 'SUCCESS',
        citizenName: "Murugan Selvam", // This is only used for initial mock data, real ones are generated later
        citizenAadhaar: "987654321098"
      });
    }
  });
  return result;
};

export const CITIZENS: Citizen[] = [
  { 
    id: "987654321098", 
    name: "Murugan Selvam", 
    dob: "1985-03-12", 
    district: "Coimbatore", 
    photo: "MS", 
    history: generateHistory([1, 2, 8, 15, 22, 45, 60], 1), 
    riskScore: 52 
  },
  { 
    id: "123456789012", 
    name: "Kavitha Rajan", 
    dob: "1990-07-22", 
    district: "Chennai", 
    photo: "KR", 
    history: generateHistory([3, 10, 40]), 
    riskScore: 18 
  },
  { 
    id: "555566667777", 
    name: "Selvapandi Nadar", 
    dob: "1978-11-30", 
    district: "Tirunelveli", 
    photo: "SN", 
    history: generateHistory([0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 20, 21, 22, 23], 1), 
    riskScore: 87 
  },
  { 
    id: "111122223333", 
    name: "Arjun Kumar", 
    dob: "2007-01-10", 
    district: "Madurai", 
    photo: "AK", 
    history: [], 
    riskScore: 0 
  },
  { 
    id: "999988887776", 
    name: "Priya Devi", 
    dob: "1995-04-18", 
    district: "Trichy", 
    photo: "PD", 
    history: generateHistory([1, 4, 12, 18, 35]), 
    riskScore: 31 
  },
  { id: "223344556677", name: "Anbu Selvan", dob: "1988-05-15", district: "Chennai", photo: "AS", history: generateHistory([2, 5, 9]), riskScore: 12 },
  { id: "334455667788", name: "Ravi Kumar", dob: "1975-09-21", district: "Coimbatore", photo: "RK", history: generateHistory([1, 1, 2, 3], 1), riskScore: 65 },
  { id: "445566778899", name: "Meena Kumari", dob: "1992-12-01", district: "Madurai", photo: "MK", history: generateHistory([6, 14, 21]), riskScore: 10 },
  { id: "556677889900", name: "Gopal Krishnan", dob: "1960-02-28", district: "Salem", photo: "GK", history: generateHistory([0, 1, 7, 8, 14, 15], 1), riskScore: 78 },
  { id: "667788990011", name: "Lakshmi Narayanan", dob: "1982-06-12", district: "Trichy", photo: "LN", history: generateHistory([3, 11, 25]), riskScore: 22 },
  { id: "778899001122", name: "Suresh Raina", dob: "1997-11-20", district: "Coimbatore", photo: "SR", history: generateHistory([4, 12, 28]), riskScore: 15 },
  { id: "889900112233", name: "Divya Bharathi", dob: "2000-01-30", district: "Vellore", photo: "DB", history: generateHistory([5, 13, 31]), riskScore: 19 },
  { id: "990011223344", name: "Vijay Sethupathi", dob: "1978-01-16", district: "Chennai", photo: "VS", history: generateHistory([1, 2, 3, 4, 5, 6], 1), riskScore: 92 },
  { id: "101122334455", name: "Dhanush Kasi", dob: "1983-07-28", district: "Madurai", photo: "DK", history: generateHistory([2, 9, 16]), riskScore: 28 },
  { id: "122334455666", name: "Trisha Krishnan", dob: "1983-05-04", district: "Chennai", photo: "TK", history: generateHistory([10, 20, 30]), riskScore: 8 }
];

export const MOCK_NOTIFICATIONS: any[] = [
  { id: 'n1', type: 'ALERT', title: 'Citizen Selvapandi Nadar flagged', description: 'Weekly limit reached for 4th consecutive week. Investigation recommended.', timestamp: '2 hours ago', read: false },
  { id: 'n2', type: 'WARNING', title: 'Dry Day Tomorrow', description: 'Terminal auto-lock will activate at 11:59 PM tonight for Labour Day.', timestamp: '4 hours ago', read: false },
  { id: 'n3', type: 'SUCCESS', title: 'Referral Submitted', description: 'De-addiction referral for Selvapandi Nadar successfully submitted to Coimbatore centre.', timestamp: '5 hours ago', read: true },
  { id: 'n4', type: 'INFO', title: 'System Sync Completed', description: '847 transactions successfully uploaded to state central server.', timestamp: 'Yesterday', read: true },
  { id: 'n5', type: 'ALERT', title: 'High Underage Attempts', description: '3 underage purchase attempts blocked in last 2 hours at Terminal TN-CB-1042.', timestamp: 'Yesterday', read: false },
  { id: 'n6', type: 'WARNING', title: 'Risk Score Increase', description: 'Citizen Murugan Selvam risk score increased to 52 — approaching HIGH threshold.', timestamp: '2 days ago', read: true },
];

export const DRY_DAYS = [
  { date: '2026-01-26', reason: 'Republic Day' },
  { date: '2026-04-14', reason: 'Tamil New Year' },
  { date: '2026-05-01', reason: 'Labour Day' },
  { date: '2026-05-18', reason: 'Election Day' }, // Tomorrow from current local time May 17
  { date: '2026-08-15', reason: 'Independence Day' },
  { date: '2026-10-02', reason: 'Gandhi Jayanti' },
  { date: '2026-11-01', reason: 'Diwali' },
];

export const generateTransactions = (count: number): Transaction[] => {
  const txs: Transaction[] = [];
  const statuses: any[] = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'LIMIT_BLOCKED', 'UNDERAGE_BLOCKED', 'EXCLUSION_BLOCKED'];
  
  for (let i = 0; i < count; i++) {
    const citizen = CITIZENS[Math.floor(Math.random() * CITIZENS.length)];
    const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    const shop = SHOP_LOCATIONS[Math.floor(Math.random() * SHOP_LOCATIONS.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 14));
    
    const txnId = `TN-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
    txs.push({
      id: `TX-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
      txnId: txnId,
      date: date.toISOString().split('T')[0],
      time: `${10 + Math.floor(Math.random() * 11)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}:00`,
      shopId: shop.id,
      shopName: shop.name,
      productId: product.id,
      productName: product.label,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      citizenName: citizen.name,
      citizenAadhaar: citizen.id
    });
  }
  return txs.sort((a, b) => new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime());
};

export const MOCK_TRANSACTIONS = generateTransactions(60);


