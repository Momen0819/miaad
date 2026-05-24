// A client of the business.

export interface Customer {
  id: string;
  name: string;
  phone: string;
  /** ISO date string of the customer's first visit. */
  createdAt: string;
  visits: number;
  /** Total amount the customer has spent, in EGP. */
  totalSpent: number;
  notes?: string;
}

export type NewCustomer = Pick<Customer, 'name' | 'phone' | 'notes'>;
