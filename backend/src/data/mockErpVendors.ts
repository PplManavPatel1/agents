export interface ErpVendor {
  id: string;
  legalName: string;
  knownAliases: string[];
  expectedCurrency: string;
  approvedBankAccounts: string[];
  typicalAmountRange: {
    min: number;
    max: number;
  };
  paymentTermsDays: number;
}

export const MOCK_ERP_VENDORS: ErpVendor[] = [
  {
    id: "VEND-1001",
    legalName: "Acme Office Supplies LLC",
    knownAliases: ["Acme Supplies", "Acme Office"],
    expectedCurrency: "USD",
    approvedBankAccounts: ["US-ACME-001122", "US-ACME-009911"],
    typicalAmountRange: { min: 300, max: 8000 },
    paymentTermsDays: 30
  },
  {
    id: "VEND-1002",
    legalName: "Northwind IT Services Inc",
    knownAliases: ["Northwind IT", "Northwind Services"],
    expectedCurrency: "USD",
    approvedBankAccounts: ["US-NW-332211"],
    typicalAmountRange: { min: 1000, max: 20000 },
    paymentTermsDays: 45
  },
  {
    id: "VEND-1003",
    legalName: "Globex Logistics GmbH",
    knownAliases: ["Globex Logistics", "Globex"],
    expectedCurrency: "EUR",
    approvedBankAccounts: ["EU-GBX-778899"],
    typicalAmountRange: { min: 500, max: 15000 },
    paymentTermsDays: 30
  }
];

export const KNOWN_INVOICE_NUMBERS = new Set<string>([
  "INV-2024-1001",
  "INV-2024-4432",
  "NW-2025-0007"
]);
