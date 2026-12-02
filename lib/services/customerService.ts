import { NotFoundError } from "@/lib/domain/errors";
import * as customerRepo from "@/lib/repositories/customerRepository";
import { db, runInTransaction } from "@/lib/repositories/executor";
import * as orderRepo from "@/lib/repositories/orderRepository";
import { customerSchema, parse, ValidationError } from "./validation";

// Zákazník se nemaže – vrací se ke svým objednávkám s reklamacemi. Služba proto
// mazání vůbec nenabízí a databáze ho navíc blokuje cizím klíčem z objednávek.

export function listCustomers(search?: string) {
  return customerRepo.listCustomers(db(), search);
}

export function listCustomerOptions() {
  return customerRepo.listCustomerOptions(db());
}

export async function getCustomerDetail(id: number) {
  const exec = db();
  const customer = await customerRepo.findCustomerById(exec, id);
  if (!customer) throw new NotFoundError("Zákazník");
  const orders = await orderRepo.listOrders(exec, { customerId: id });
  return { customer, orders };
}

export async function createCustomer(input: unknown) {
  const data = parse(customerSchema, input);
  return runInTransaction(async (tx) => {
    if (await customerRepo.findCustomerByEmail(tx, data.email)) {
      throw new ValidationError({ email: ["Zákazník s tímto e-mailem už existuje."] });
    }
    return customerRepo.insertCustomer(tx, data);
  });
}

export async function updateCustomer(id: number, input: unknown) {
  const data = parse(customerSchema, input);
  await runInTransaction(async (tx) => {
    if (!(await customerRepo.findCustomerById(tx, id))) throw new NotFoundError("Zákazník");
    const sameEmail = await customerRepo.findCustomerByEmail(tx, data.email);
    if (sameEmail && sameEmail.id !== id) {
      throw new ValidationError({ email: ["Zákazník s tímto e-mailem už existuje."] });
    }
    await customerRepo.updateCustomer(tx, id, data);
  });
}
