
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

// ... (interface WhatsAppAccount remains the same)

export default function DashboardPage() {
  // ... (existing state variables remain the same)
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [ewalletAddress, setEwalletAddress] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalError, setWithdrawalError] = useState("");
  const [withdrawalSuccess, setWithdrawalSuccess] = useState("");

  // ... (useEffect and fetchDashboardData remain the same)

  // ... (handleAddAccount and handleSendMessage remain the same)

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsWithdrawing(true);
    setWithdrawalError("");
    setWithdrawalSuccess("");

    try {
      const res = await fetch("/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseInt(withdrawalAmount),
          ewalletAddress,
        }),
      });

      if (res.ok) {
        setWithdrawalSuccess("Withdrawal request submitted successfully!");
        setWithdrawalAmount("");
        setEwalletAddress("");
        fetchDashboardData(); // Refresh balance
      } else {
        const data = await res.json();
        setWithdrawalError(data.error || "Failed to submit withdrawal request");
      }
    } catch (error) {
      setWithdrawalError("An unexpected error occurred.");
    } finally {
      setIsWithdrawing(false);
    }
  };

  // ... (loading status return remains the same)

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="md:col-span-2 flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="text-right">
            <p className="text-lg">Welcome, {session?.user?.name}</p>
            <p className="text-lg font-semibold">Balance: Rp {balance.toLocaleString("id-ID")}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">WhatsApp Accounts</h2>
          {/* ... Add Account UI ... */}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Withdraw Funds</h2>
          <form onSubmit={handleWithdrawal} className="space-y-4">
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Amount (min. Rp 10,500)</label>
              <input id="amount" type="number" value={withdrawalAmount} onChange={(e) => setWithdrawalAmount(e.target.value)} required min="10500" className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div>
              <label htmlFor="ewallet" className="block text-sm font-medium text-gray-700">DANA E-Wallet Address</label>
              <input id="ewallet" type="text" value={ewalletAddress} onChange={(e) => setEwalletAddress(e.target.value)} required className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            {withdrawalError && <p className="text-sm text-red-500">{withdrawalError}</p>}
            {withdrawalSuccess && <p className="text-sm text-green-500">{withdrawalSuccess}</p>}
            <div>
              <button type="submit" disabled={isWithdrawing || balance < 10500} className="w-full px-4 py-2 font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400">
                {isWithdrawing ? "Submitting..." : "Request Withdrawal"}
              </button>
            </div>
          </form>
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Send Message</h2>
          {/* ... Send Message Form ... */}
        </div>
      </div>
    </div>
  );
}
