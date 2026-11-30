// Bills page – matches "Bills - SakuWise.png"
"use client";

import Layout from "@/components/layout/Layout";
import InfoCard from "@/components/ui/InfoCard";

export const metadata = {
  title: "Bills – SakuWise",
};

export default function BillsPage() {
  return (
    <Layout>
      <section className="space-y-6 py-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-emerald-900">Bills</h1>
        <InfoCard
          title="Upcoming Bills"
          items={[
            "Electricity – Rp 250 k (Due 05/12)",
            "Internet – Rp 150 k (Due 10/12)",
            "Credit Card – Rp 500 k (Due 15/12)",
            "Rent – Rp 2 M (Due 01/12)",
          ]}
        />
      </section>
    </Layout>
  );
}
