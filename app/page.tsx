import Link from "next/link";

export default function HomePage() {
  return (
    <div style={{ textAlign: "center", marginTop: "3rem" }}>
      <h2>Campus AV &amp; Equipment Loans</h2>
      <p>Borrow AV gear, laptop carts and other equipment for your class, event or meeting.</p>
      <Link href="/equipment">Browse available equipment</Link><br />
      <Link href="/request">Request equipment</Link><br />
      <Link href="/status">Check the status of a request</Link>
    </div>
  );
}