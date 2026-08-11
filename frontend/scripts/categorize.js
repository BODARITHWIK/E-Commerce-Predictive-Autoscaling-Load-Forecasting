import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, '../src/data/products.js');
let code = fs.readFileSync(filePath, 'utf8');

const footwearIds = [22, 59, 61, 62, 63, 64, 65, 68, 69, 70, 71, 87, 88, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117];
const accessoriesIds = [23, 24, 58, 60, 85, 86, 89, 90, 91, 92, 93, 94];

footwearIds.forEach(id => {
  const regex = new RegExp('(id:\\s*' + id + ',[\\s\\S]*?category:\\s*")[^"]+(")', 'g');
  code = code.replace(regex, '$1Footwear$2');
});

accessoriesIds.forEach(id => {
  const regex = new RegExp('(id:\\s*' + id + ',[\\s\\S]*?category:\\s*")[^"]+(")', 'g');
  code = code.replace(regex, '$1Accessories$2');
});

code = code.replace(/'v19'/g, "'v20'");

fs.writeFileSync(filePath, code, 'utf8');
console.log('Successfully updated product categories to Footwear and Accessories and set version to v20.');
