import React, { useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Wallet,
  Smartphone,
  Landmark,
  Lock,
  IndianRupee,
  RefreshCcw,
  Copy,
  BadgeCheck,
  User,
  KeyRound,
} from "lucide-react"
import "./App.css"

const initialTransactions = []

const banks = ["HDFC Bank", "ICICI Bank", "Axis Bank", "SBI", "Kotak", "Federal Bank"]

const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value)

function luhnCheck(cardNumber) {
  const digits = cardNumber.replace(/\D/g, "")
  let sum = 0
  let shouldDouble = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10)
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    shouldDouble = !shouldDouble
  }
  return digits.length >= 13 && digits.length <= 19 && sum % 10 === 0
}

function generateTxnId() {
  return `TXN${Date.now()}`
}

function maskCard(number) {
  const digits = number.replace(/\D/g, "")
  if (digits.length < 4) return "••••"
  return `•••• •••• •••• ${digits.slice(-4)}`
}

function InputField({ label, value, onChange, placeholder, type = "text", icon: Icon }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="input-wrap">
        {Icon && <Icon size={16} className="input-icon" />}
        <input type={type} value={value} onChange={onChange} placeholder={placeholder} />
      </div>
    </div>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={onChange}>
        {options.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  )
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick} className={`tab-btn ${active ? "active" : ""}`}>
      <Icon size={16} />
      {label}
    </button>
  )
}

function StatusBadge({ status }) {
  return <span className={`badge ${status.toLowerCase()}`}>{status}</span>
}

export default function App() {
  const [activeMethod, setActiveMethod] = useState("card")
  const [amount, setAmount] = useState("999")
  const [merchantName, setMerchantName] = useState("Maniyar Electronics")
  const [orderId, setOrderId] = useState("ORD-2026-1001")
  const [email, setEmail] = useState("sanketmaniyar5578@gmail.com")
  const [phone, setPhone] = useState("9876543210")
  const [statusMode, setStatusMode] = useState("random")
  const [processing, setProcessing] = useState(false)
  const [step, setStep] = useState(0)
  const [receipt, setReceipt] = useState(null)
  const [transactions, setTransactions] = useState(initialTransactions)

  const [cardData, setCardData] = useState({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  })

  const [upiId, setUpiId] = useState("")
  const [bank, setBank] = useState("HDFC Bank")
  const [bankUserId, setBankUserId] = useState("")
  const [bankPassword, setBankPassword] = useState("")
  const [bankTxnPassword, setBankTxnPassword] = useState("")

  const numericAmount = useMemo(() => Math.max(1, Number(amount) || 0), [amount])

  const cardValid = useMemo(() => {
    const expOk = /^((0[1-9])|(1[0-2]))\/(\d{2})$/.test(cardData.expiry)
    const cvvOk = /^\d{3,4}$/.test(cardData.cvv)
    const nameOk = cardData.name.trim().length >= 3
    return nameOk && luhnCheck(cardData.number) && expOk && cvvOk
  }, [cardData])

  const upiValid = /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upiId)
  const bankValid =
    bank.trim() !== "" &&
    bankUserId.trim().length >= 4 &&
    bankPassword.trim().length >= 4 &&
    bankTxnPassword.trim().length >= 4

  const currentValid =
    activeMethod === "card" ? cardValid : activeMethod === "upi" ? upiValid : bankValid

  const simulateStatus = () => {
    if (statusMode === "success") return "Success"
    if (statusMode === "failed") return "Failed"
    if (statusMode === "pending") return "Pending"
    const statuses = ["Success", "Success", "Success", "Pending", "Failed"]
    return statuses[Math.floor(Math.random() * statuses.length)]
  }

  const handlePayment = async () => {
    if (!currentValid || processing) return

    setProcessing(true)
    setReceipt(null)
    setStep(10)

    const checkpoints = [20, 35, 55, 75, 100]
    for (const point of checkpoints) {
      await new Promise((r) => setTimeout(r, 700))
      setStep(point)
    }

    const finalStatus = simulateStatus()

    const txn = {
      id: generateTxnId(),
      method: activeMethod === "card" ? "Card" : activeMethod === "upi" ? "UPI" : "Net Banking",
      amount: numericAmount,
      status: finalStatus,
      time: new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
      merchantName,
      orderId,
      email,
      phone,
      reference:
        activeMethod === "card"
          ? maskCard(cardData.number)
          : activeMethod === "upi"
          ? upiId
          : `${bank} / ${bankUserId}`,
    }

    setTransactions((prev) => [txn, ...prev])
    setReceipt(txn)
    setProcessing(false)
  }

  const copyTxn = async () => {
    if (!receipt) return
    await navigator.clipboard.writeText(receipt.id)
    alert("Transaction ID copied")
  }

  const resetForm = () => {
    setReceipt(null)
    setProcessing(false)
    setStep(0)
    setCardData({ name: "", number: "", expiry: "", cvv: "" })
    setUpiId("")
    setBank("HDFC Bank")
    setBankUserId("")
    setBankPassword("")
    setBankTxnPassword("")
  }

  return (
    <div className="app">
      <div className="background-glow"></div>

      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="hero"
        >
          <div>
            <div className="pill">
              <ShieldCheck size={16} />
              Payment Gateway Simulator
            </div>
            <h1>Payment Processing Simulator</h1>
            <p>
              This interface simulates realistic online payment flows including input
              validation, authorization processing, transaction status handling, and
              receipt generation.
            </p>
            <p>
              By Sanket Maniyar - Reg. No. 23BEL0006
            </p>
          </div>

          <div className="summary-card">
            <div className="summary-top">
              <div>
                <span>Transaction Amount</span>
                <h2>{formatINR(numericAmount)}</h2>
              </div>
              <div className="icon-box">
                <IndianRupee size={28} />
              </div>
            </div>

            <div className="summary-note">
              This shows the amount for the current payment request.
            </div>

            <div className="summary-grid">
              <div>
                <span>Merchant</span>
                <p>{merchantName}</p>
              </div>
              <div>
                <span>Order ID</span>
                <p>{orderId}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="main-grid">
          <div className="checkout-card">
            <h2>
              <Lock size={22} /> Payment Details
            </h2>

            <div className="form-grid">
              <InputField label="Merchant Name" value={merchantName} onChange={(e) => setMerchantName(e.target.value)} />
              <InputField label="Order ID" value={orderId} onChange={(e) => setOrderId(e.target.value)} />
              <InputField label="Customer Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <InputField label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <InputField label="Amount (₹)" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} />
              <SelectField
                label="Simulation Result"
                value={statusMode}
                onChange={(e) => setStatusMode(e.target.value)}
                options={["random", "success", "pending", "failed"]}
              />
            </div>

            <div className="tabs">
              <TabButton active={activeMethod === "card"} onClick={() => setActiveMethod("card")} icon={CreditCard} label="Card" />
              <TabButton active={activeMethod === "upi"} onClick={() => setActiveMethod("upi")} icon={Smartphone} label="UPI" />
              <TabButton active={activeMethod === "bank"} onClick={() => setActiveMethod("bank")} icon={Landmark} label="Net Banking" />
            </div>

            {activeMethod === "card" && (
              <div className="form-grid method-grid">
                <div className="full">
                  <InputField
                    label="Cardholder Name"
                    value={cardData.name}
                    onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                    placeholder="Sanket Maniyar"
                  />
                </div>

                <div className="full">
                  <InputField
                    label="Card Number"
                    value={cardData.number}
                    onChange={(e) => setCardData({ ...cardData, number: e.target.value.replace(/[^\d ]/g, "") })}
                    placeholder="4242 4242 4242 4242"
                  />
                  <small>Use test card: 4242424242424242</small>
                </div>

                <InputField
                  label="Expiry"
                  value={cardData.expiry}
                  onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                  placeholder="12/28"
                />

                <InputField
                  label="CVV"
                  value={cardData.cvv}
                  onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, "") })}
                  placeholder="123"
                />
              </div>
            )}

            {activeMethod === "upi" && (
              <div className="method-grid">
                <InputField
                  label="UPI ID"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@okaxis"
                />
                <small>Example: sanket@okhdfcbank</small>
              </div>
            )}

            {activeMethod === "bank" && (
              <div className="form-grid method-grid">
                <SelectField label="Select Bank" value={bank} onChange={(e) => setBank(e.target.value)} options={banks} />

                <InputField
                  label="Customer ID / User ID"
                  value={bankUserId}
                  onChange={(e) => setBankUserId(e.target.value)}
                  placeholder="Enter net banking user ID"
                  icon={User}
                />

                <InputField
                  label="Login Password"
                  type="password"
                  value={bankPassword}
                  onChange={(e) => setBankPassword(e.target.value)}
                  placeholder="Enter login password"
                  icon={KeyRound}
                />

                <InputField
                  label="Transaction Password"
                  type="password"
                  value={bankTxnPassword}
                  onChange={(e) => setBankTxnPassword(e.target.value)}
                  placeholder="Enter transaction password"
                  icon={KeyRound}
                />

                <div className="full netbank-note">
                  This simulated net banking flow includes bank selection, customer credentials, and transaction authorization fields to reflect a realistic checkout experience.
                </div>
              </div>
            )}

            <div className="progress-card">
              <div className="progress-head">
                <p>Transaction Processing</p>
                <span className="secure-tag">Sandbox Mode</span>
              </div>

              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${step}%` }}></div>
              </div>

              <p className="progress-text">
                {processing
                  ? "Simulating payment request validation, authorization, and status response..."
                  : "Ready to process the current payment request."}
              </p>
            </div>

            <div className="button-row">
              <button
                onClick={handlePayment}
                disabled={!currentValid || processing}
                className={`pay-btn ${!currentValid || processing ? "disabled" : ""}`}
              >
                {processing ? "Processing..." : `Pay ${formatINR(numericAmount)}`}
              </button>

              <button onClick={resetForm} className="reset-btn">
                <RefreshCcw size={16} />
                Reset
              </button>
            </div>
          </div>

          <div className="side-panel">
            <AnimatePresence>
              {receipt && (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 18 }}
                  className="receipt-card"
                >
                  <h2>
                    {receipt.status === "Success" ? (
                      <CheckCircle2 className="success-icon" />
                    ) : (
                      <AlertCircle className={receipt.status === "Pending" ? "pending-icon" : "failed-icon"} />
                    )}
                    Payment Receipt
                  </h2>

                  <div className="receipt-box">
                    <div className="receipt-row top">
                      <span>Transaction Status</span>
                      <StatusBadge status={receipt.status} />
                    </div>

                    <h3>{formatINR(receipt.amount)}</h3>

                    <div className="receipt-details">
                      <div><span>Merchant</span><strong>{receipt.merchantName}</strong></div>
                      <div><span>Order ID</span><strong>{receipt.orderId}</strong></div>
                      <div><span>Method</span><strong>{receipt.method}</strong></div>
                      <div><span>Reference</span><strong>{receipt.reference}</strong></div>
                      <div>
                        <span>Transaction ID</span>
                        <strong className="txn-copy">
                          {receipt.id}
                          <button onClick={copyTxn}><Copy size={16} /></button>
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="sim-note">
                    <BadgeCheck size={16} />
                    This is a simulation environment. No real funds are transferred.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="transactions-card">
              <h2><Wallet size={22} /> Recent Transactions</h2>

              <div className="transaction-list">
                {transactions.length === 0 ? (
                  <div className="empty-state">No transactions processed yet.</div>
                ) : (
                  transactions.map((txn) => (
                    <div key={txn.id} className="txn-item">
                      <div className="txn-top">
                        <div>
                          <p>{txn.method}</p>
                          <span>{txn.id}</span>
                        </div>
                        <StatusBadge status={txn.status} />
                      </div>
                      <div className="txn-bottom">
                        <span>{txn.time}</span>
                        <strong>{formatINR(txn.amount)}</strong>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}