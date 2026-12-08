import { openDB } from "@/lib/db";
import { Equipment } from "@/lib/types";
import styles from "./styles.module.css";

export const revalidate = 60 // rebuild this page at most once every 60 seconds

export default async function EquipmentPage()
{
  const db = await openDB();
  const equipment: Equipment[] = await db.all("SELECT * FROM equipment ORDER BY category, name");

  return (
    <div>
      <h1>Available Equipment</h1>
      <table className={styles.equipment_table}>
        <thead>
          <tr><th>Item</th><th>Category</th><th>Description</th></tr>
        </thead>
        <tbody>
          {
            equipment.map( item => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{item.description}</td>
              </tr>
            ))
          }
        </tbody>
      </table>
    </div>
  );
}