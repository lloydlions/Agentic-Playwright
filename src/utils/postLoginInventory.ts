import { readCsvSingleton } from './csvReader';

export interface PostLoginInventoryData {
  productName: string;
  addToCartTestId: string;
  sortOptionLabel: string;
  sortOptionValue: string;
  firstProductTitle: string;
}

const FILE = 'postLoginInventory.csv';

export function resolvePostLoginInventory(): PostLoginInventoryData {
  const row = readCsvSingleton(FILE);

  return {
    productName: row.productName,
    addToCartTestId: row.addToCartTestId,
    sortOptionLabel: row.sortOptionLabel,
    sortOptionValue: row.sortOptionValue,
    firstProductTitle: row.firstProductTitle,
  };
}