import React from "react";
import {
    FaHistory,
    FaArrowUp,
    FaArrowDown,
    FaWallet,
    FaCreditCard,
    FaShoppingBag,
    FaTicketAlt,
    FaUndo
} from "react-icons/fa";

const TransactionHistory = ({ transactions }) => {
    const getCategoryIcon = (category) => {
        switch (category) {
            case "WALLET_TOPUP":
                return <FaWallet style={{ color: "#2e7d32" }} />;
            case "PROGRAM_PURCHASE":
                return <FaShoppingBag style={{ color: "#1976d2" }} />;
            case "CLASS_BOOKING":
                return <FaTicketAlt style={{ color: "#6a1b9a" }} />;
            case "REFUND":
                return <FaUndo style={{ color: "#ed6c02" }} />;
            default:
                return <FaHistory />;
        }
    };

    const getStatusBadge = (type) => {
        if (type === "CREDIT") {
            return (
                <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "4px 10px",
                    borderRadius: "12px",
                    backgroundColor: "#e8f5e9",
                    color: "#2e7d32",
                    fontSize: "11px",
                    fontWeight: "800",
                    letterSpacing: "0.5px"
                }}>
                    <FaArrowUp size={8} /> CREDIT
                </span>
            );
        }
        return (
            <span style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 10px",
                borderRadius: "12px",
                backgroundColor: "#ffebee",
                color: "#d32f2f",
                fontSize: "11px",
                fontWeight: "800",
                letterSpacing: "0.5px"
            }}>
                <FaArrowDown size={8} /> DEBIT
            </span>
        );
    };

    if (!transactions || transactions.length === 0) {
        return (
            <div style={styles.emptyContainer}>
                <FaHistory style={{ fontSize: "40px", color: "#cbd5e1", marginBottom: "15px" }} />
                <h3 style={{ margin: 0, fontSize: "16px", color: "#64748b" }}>No transactions yet</h3>
                <p style={{ margin: "5px 0 0", fontSize: "13px", color: "#94a3b8" }}>Your financial activities will appear here.</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Transaction History</h2>
            <div style={styles.list}>
                {transactions.map((tx) => (
                    <div key={tx.id} style={styles.row}>
                        <div style={styles.iconContainer}>
                            {getCategoryIcon(tx.category)}
                        </div>

                        <div style={styles.info}>
                            <h4 style={styles.description}>{tx.description || "No description"}</h4>
                            <p style={styles.meta}>
                                {new Date(tx.created_at).toLocaleDateString()} at {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                <span style={{ margin: "0 8px", opacity: 0.3 }}>|</span>
                                {tx.category.replace('_', ' ')}
                            </p>
                        </div>

                        <div style={styles.amountContainer}>
                            <h3 style={{
                                ...styles.amount,
                                color: tx.type === "CREDIT" ? "#2e7d32" : "#1e293b"
                            }}>
                                {tx.type === "CREDIT" ? "+" : "-"}₹{Number(tx.amount).toLocaleString()}
                            </h3>
                            {getStatusBadge(tx.type)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    container: {
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(10px)",
        borderRadius: "24px",
        padding: "35px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.06)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        marginTop: "0",
        marginBottom: "40px"
    },
    title: {
        fontSize: "22px",
        fontWeight: "800",
        margin: "0 0 25px 0",
        color: "#1e293b",
        letterSpacing: "-0.5px",
    },
    list: {
        display: "flex",
        flexDirection: "column",
        gap: "12px"
    },
    row: {
        display: "flex",
        alignItems: "center",
        padding: "16px",
        backgroundColor: "#fff",
        borderRadius: "16px",
        border: "1px solid #f1f5f9",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        cursor: "default"
    },
    iconContainer: {
        width: "48px",
        height: "48px",
        borderRadius: "14px",
        backgroundColor: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "20px",
        marginRight: "16px"
    },
    info: {
        flex: 1
    },
    description: {
        margin: "0 0 4px 0",
        fontSize: "15px",
        fontWeight: "700",
        color: "#1e293b"
    },
    meta: {
        margin: 0,
        fontSize: "12px",
        color: "#64748b",
        fontWeight: "500"
    },
    amountContainer: {
        textAlign: "right",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "4px"
    },
    amount: {
        margin: 0,
        fontSize: "18px",
        fontWeight: "800",
        letterSpacing: "-0.5px"
    },
    emptyContainer: {
        backgroundColor: "white",
        borderRadius: "24px",
        padding: "60px 40px",
        textAlign: "center",
        border: "1px dashed #cbd5e1",
        marginBottom: "40px"
    }
};

export default TransactionHistory;
