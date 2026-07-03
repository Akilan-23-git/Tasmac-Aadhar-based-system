/**
 * FILE: citizens.ts
 * PURPOSE: Core mock citizen profiles for TASMAC regulatory tracking.
 * USED IN: Lookup systems, shop terminal checkouts, and citizen portal logins.
 * KEY CONSTANTS: CITIZENS
 */

import { Citizen, Transaction } from "../types";

/**
 * Generates history of past purchases for a citizen.
 */
const generateHistory = (
  daysAgo: number[], 
  name: string = "Murugan Selvam", 
  aadhaar: string = "987654321098", 
  count: number = 1
): Transaction[] => {
  const result: Transaction[] = [];
  daysAgo.forEach((day) => {
    for (let i = 0; i < count; i++) {
      const d = new Date();
      d.setDate(d.getDate() - day);
      const hour = 10 + Math.floor(Math.random() * 11);
      const min = Math.floor(Math.random() * 60).toString().padStart(2, '0');
      const txnId = `TN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      result.push({
        id: `TX-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        txnId: txnId,
        date: d.toISOString().split('T')[0],
        time: `${hour}:${min}:00`,
        shopId: "TN-CB-1042",
        shopName: "Gandhipuram TASMAC",
        productId: "W750",
        productName: "Whisky 750ml",
        status: 'SUCCESS',
        citizenName: name,
        citizenAadhaar: aadhaar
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
    history: generateHistory([1, 2, 8, 15, 22, 45, 60], "Murugan Selvam", "987654321098", 1), 
    riskScore: 52 
  },
  { 
    id: "123456789012", 
    name: "Kavitha Rajan", 
    dob: "1990-07-22", 
    district: "Chennai", 
    photo: "KR", 
    history: generateHistory([3, 10, 40], "Kavitha Rajan", "123456789012"), 
    riskScore: 18 
  },
  { 
    id: "555566667777", 
    name: "Selvapandi Nadar", 
    dob: "1978-11-30", 
    district: "Tirunelveli", 
    photo: "SN", 
    history: generateHistory([0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 20, 21, 22, 23], "Selvapandi Nadar", "555566667777", 1), 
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
    history: generateHistory([1, 4, 12, 18, 35], "Priya Devi", "999988887776"), 
    riskScore: 31 
  },
  { 
    id: "223344556677", 
    name: "Anbu Selvan", 
    dob: "1988-05-15", 
    district: "Chennai", 
    photo: "AS", 
    history: generateHistory([2, 5, 9], "Anbu Selvan", "223344556677"), 
    riskScore: 12 
  },
  { 
    id: "334455667788", 
    name: "Ravi Kumar", 
    dob: "1975-09-21", 
    district: "Coimbatore", 
    photo: "RK", 
    history: generateHistory([1, 1, 2, 3], "Ravi Kumar", "334455667788", 1), 
    riskScore: 65 
  },
  { 
    id: "445566778899", 
    name: "Meena Kumari", 
    dob: "1992-12-01", 
    district: "Madurai", 
    photo: "MK", 
    history: generateHistory([6, 14, 21], "Meena Kumari", "445566778899"), 
    riskScore: 10 
  },
  { 
    id: "556677889900", 
    name: "Gopal Krishnan", 
    dob: "1960-02-28", 
    district: "Salem", 
    photo: "GK", 
    history: generateHistory([0, 1, 7, 8, 14, 15], "Gopal Krishnan", "556677889900", 1), 
    riskScore: 78 
  },
  { 
    id: "667788990011", 
    name: "Lakshmi Narayanan", 
    dob: "1982-06-12", 
    district: "Trichy", 
    photo: "LN", 
    history: generateHistory([3, 11, 25], "Lakshmi Narayanan", "667788990011"), 
    riskScore: 22 
  },
  { 
    id: "778899001122", 
    name: "Suresh Raina", 
    dob: "1997-11-20", 
    district: "Coimbatore", 
    photo: "SR", 
    history: generateHistory([4, 12, 28], "Suresh Raina", "778899001122"), 
    riskScore: 15 
  },
  { 
    id: "889900112233", 
    name: "Divya Bharathi", 
    dob: "2000-01-30", 
    district: "Vellore", 
    photo: "DB", 
    history: generateHistory([5, 13, 31], "Divya Bharathi", "889900112233"), 
    riskScore: 19 
  },
  { 
    id: "990011223344", 
    name: "Vijay Sethupathi", 
    dob: "1978-01-16", 
    district: "Chennai", 
    photo: "VS", 
    history: generateHistory([1, 2, 3, 4, 5, 6], "Vijay Sethupathi", "990011223344", 1), 
    riskScore: 92 
  },
  { 
    id: "101122334455", 
    name: "Dhanush Kasi", 
    dob: "1983-07-28", 
    district: "Madurai", 
    photo: "DK", 
    history: generateHistory([2, 9, 16], "Dhanush Kasi", "101122334455"), 
    riskScore: 28 
  },
  { 
    id: "122334455666", 
    name: "Trisha Krishnan", 
    dob: "1983-05-04", 
    district: "Chennai", 
    photo: "TK", 
    history: generateHistory([10, 20, 30], "Trisha Krishnan", "122334455666"), 
    riskScore: 8 
  }
];
