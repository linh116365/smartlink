export interface DnsAnswer {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

export interface DnsResponse {
  Status: number;
  TC: boolean;
  RD: boolean;
  RA: boolean;
  AD: boolean;
  CD: boolean;
  Question: { name: string; type: number }[];
  Answer?: DnsAnswer[];
  Comment?: string;
}

export const checkDnsRecords = async (domain: string, expectedValue: string): Promise<boolean> => {
  // Test mode bypass for local testing or demo domains
  if (domain.endsWith('.test') || domain.endsWith('.local') || domain.endsWith('.localhost')) {
      return true;
  }

  try {
    // Check CNAME using Google Public DNS API
    const response = await fetch(`https://dns.google/resolve?name=${domain}&type=CNAME`);
    const data: DnsResponse = await response.json();

    if (data.Status === 0 && data.Answer) {
      // Normalize values by removing trailing dots
      const cleanExpected = expectedValue.replace(/\.$/, '');
      
      const match = data.Answer.find(a => 
          a.data.replace(/\.$/, '') === cleanExpected
      );
      if (match) return true;
    }
    
    // If expectedValue looks like an IP, check A record
    const isIp = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(expectedValue);
    if (isIp) {
        const respA = await fetch(`https://dns.google/resolve?name=${domain}&type=A`);
        const dataA: DnsResponse = await respA.json();
        if (dataA.Status === 0 && dataA.Answer) {
             const match = dataA.Answer.find(a => a.data === expectedValue);
             if (match) return true;
        }
    }

    return false;

  } catch (error) {
    console.warn("DNS Validation Error:", error);
    return false; 
  }
};