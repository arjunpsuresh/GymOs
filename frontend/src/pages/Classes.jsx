import { useState, useEffect } from "react";
import config from "../config";

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState(false);
  const [viewMode, setViewMode] = useState("cards");

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await fetch(`${config.API_URL}/classes/`);
      if (!res.ok) throw new Error("Failed to fetch classes");
      const data = await res.json();
      setClasses(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load classes. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClass = async (classId, className) => {
    const cls = classes.find(c => c.id === classId);

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to join a class.");
      return;
    }

    setActionLoading(true);
    try {
      // 1. Create booking in DB (even if premium, it will be 'pending')
      const bookRes = await fetch(`${config.API_URL}/classes/${classId}/book/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const bookData = await bookRes.json();

      if (!bookRes.ok) {
        if (bookData.can_waitlist) {
          if (window.confirm(bookData.message)) {
            await handleJoinWaitlist(classId, className);
          }
          return;
        }
        alert(bookData.error || bookData.detail || "Failed to join class");
        return;
      }

      // 2. If premium, proceed to Stripe
      if (cls.is_premium && bookData.needs_payment) {
        try {
          const stripeRes = await fetch(`${config.API_URL}/stripe/checkout/`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              // FIX (High): Do NOT send amount from frontend — backend fetches price from DB securely
              product_name: `Premium Class: ${className}`,
              booking_id: bookData.id,
            }),
          });
          const stripeData = await stripeRes.json();
          if (stripeRes.ok && stripeData.url) {
            window.location.href = stripeData.url;
          } else {
            alert(stripeData.error || "Booking saved, but payment initiation failed. Please check your dashboard.");
          }
        } catch (err) {
          console.error(err);
          alert("Booking saved, but a network error occurred during payment setup. Please check your dashboard.");
        }
      } else {
        alert(bookData.message || "Successfully joined class!");
        fetchClasses(); // Refresh data
      }

    } catch (err) {
      console.error(err);
      alert("Network error. Please try again later.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleJoinWaitlist = async (classId, className) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to join the waitlist.");
      return;
    }
    setActionLoading(true);
    try {
      const res = await fetch(`${config.API_URL}/waitlist/${classId}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchClasses();
      } else {
        alert(data.error || "Failed to join waitlist");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ ...styles.container, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <h2>Loading classes...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ ...styles.container, textAlign: 'center', padding: '100px' }}>
        <h2 style={{ color: 'red' }}>{error}</h2>
      </div>
    );
  }

  const filteredClasses = filter === "all" ? classes : classes.filter(c => c.class_type === filter);

  // Grouping for schedule view
  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const getClassesForDay = (day) => {
    return filteredClasses.filter(c =>
      c.days.toLowerCase().includes(day.toLowerCase()) ||
      c.days.toLowerCase().includes(day.substring(0, 3).toLowerCase())
    ).sort((a, b) => a.time.localeCompare(b.time));
  };

  return (
    <div style={styles.container}>
      <section style={styles.header}>
        <h1 style={styles.title}>Group Classes</h1>
        <p style={styles.subtitle}>Secure your permanent spot in our specialized group sessions</p>
      </section>

      <section style={styles.filterSection}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '30px' }}>
          <button
            onClick={() => setViewMode("cards")}
            style={{ ...styles.viewToggleBtn, ...(viewMode === "cards" && styles.viewToggleBtnActive) }}
          >
            Card View
          </button>
          <button
            onClick={() => setViewMode("schedule")}
            style={{ ...styles.viewToggleBtn, ...(viewMode === "schedule" && styles.viewToggleBtnActive) }}
          >
            Weekly Schedule
          </button>
        </div>

        <h3 style={styles.filterTitle}>Filter by Type:</h3>
        <div style={styles.filterButtons}>
          {["all", "hiit", "zumba", "pilates", "boxing"].map((type) => (
            <button
              key={type}
              style={{
                ...styles.filterBtn,
                ...(filter === type && styles.filterBtnActive)
              }}
              onClick={() => setFilter(type)}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </section>

      {viewMode === "cards" ? (
        <section style={styles.classesGrid}>
          {filteredClasses.map((cls) => (
            <div key={cls.id} style={styles.classCard}>
              <div style={styles.classHeader}>
                <h3 style={styles.className}>{cls.name}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                  <span style={styles.classType}>{cls.class_type.toUpperCase()}</span>
                  {cls.is_premium && <span style={styles.premiumTag}>PREMIUM</span>}
                </div>
              </div>
              <p style={styles.instructor}>
                👤 Instructor: {cls.instructor_name}
              </p>
              <p style={styles.detail}>🕐 {cls.time}</p>
              <p style={styles.detail}>📅 {cls.days}</p>
              <p style={{ ...styles.detail, fontSize: '12px', fontStyle: 'italic' }}>
                Schedule: {new Date(cls.start_date).toLocaleDateString()} to {new Date(cls.end_date).toLocaleDateString()}
              </p>
              <p style={styles.price}>
                💰 {cls.is_premium ? `₹${cls.price}` : "Free"}
              </p>
              <div style={styles.capacityBar}>
                <div
                  style={{
                    ...styles.capacityFill,
                    width: `${(cls.enrolled / cls.capacity) * 100}%`
                  }}
                />
              </div>
              <p style={styles.capacity}>
                {cls.enrolled}/{cls.capacity} participants
              </p>
              {!cls.is_available && (
                <p style={{
                  fontSize: '12px',
                  color: '#d32f2f',
                  fontWeight: 'bold',
                  margin: '10px 0',
                  padding: '5px',
                  backgroundColor: '#fee2e2',
                  borderRadius: '4px',
                  textAlign: 'center',
                  border: '1px solid #fecaca'
                }}>
                  ⚠️ No Instructor Available
                </p>
              )}
              <button
                style={{
                  ...styles.enrollBtn,
                  ...(cls.is_booked ? styles.bookedBtn : {}),
                  ...(cls.on_waitlist ? styles.waitlistBtn : {}),
                  ...(cls.enrolled >= cls.capacity && !cls.on_waitlist && !cls.is_booked ? styles.waitlistActionBtn : {}),
                  ...((!cls.is_available || (cls.enrolled >= cls.capacity && !cls.on_waitlist && !cls.is_booked && !cls.on_waitlist)) && !cls.is_available ? styles.enrollBtnFull : {}),
                  ...(actionLoading ? { opacity: 0.7, cursor: 'not-allowed' } : {})
                }}
                onClick={() => {
                  if (cls.is_booked || cls.on_waitlist || !cls.is_available) return;
                  cls.enrolled >= cls.capacity ? handleJoinWaitlist(cls.id, cls.name) : handleJoinClass(cls.id, cls.name);
                }}
                disabled={!cls.is_available || actionLoading || cls.is_booked || cls.on_waitlist}
              >
                {actionLoading ? "Processing..." :
                  cls.is_booked ? "✓ Enrolled (All Sessions)" :
                    cls.on_waitlist ? "On Waitlist" :
                      !cls.is_available ? "Unavailable" :
                        cls.enrolled >= cls.capacity ? "Join Waitlist" :
                          cls.is_premium ? "Book (All Sessions)" : "Join Class"}
              </button>
            </div>
          ))}
        </section>
      ) : (
        <section style={styles.scheduleView}>
          <div style={styles.scheduleGrid}>
            {daysOfWeek.map(day => (
              <div key={day} style={styles.dayColumn}>
                <h4 style={styles.dayHeader}>{day}</h4>
                <div style={styles.sessionList}>
                  {getClassesForDay(day).map(cls => (
                    <div key={`${day}-${cls.id}`} style={styles.scheduleItem}>
                      <span style={styles.scheduleTime}>{cls.time}</span>
                      <p style={styles.scheduleName}>{cls.name}</p>
                      <p style={{ fontSize: '11px', color: '#666', margin: '2px 0' }}>👤 {cls.instructor_name}</p>
                      <span style={{
                        ...styles.scheduleTag,
                        background: cls.class_type === 'hiit' ? '#ff4d4d' : cls.class_type === 'zumba' ? '#9c27b0' : '#2196f3'
                      }}>
                        {cls.class_type}
                      </span>
                      {cls.is_booked && <span style={styles.bookedBadge}>✓ Booked</span>}
                    </div>
                  ))}
                  {getClassesForDay(day).length === 0 && (
                    <p style={styles.noClasses}>Rest Day</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#f5f5f5"
  },
  header: {
    background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
    color: "#fff",
    padding: "80px 40px",
    textAlign: "center"
  },
  title: {
    fontSize: "48px",
    fontWeight: "bold",
    marginBottom: "15px"
  },
  subtitle: {
    fontSize: "20px",
    color: "#ccc"
  },
  filterSection: {
    padding: "40px",
    textAlign: "center",
    background: "#fff",
    borderBottom: "1px solid #eee"
  },
  filterTitle: {
    marginBottom: "20px",
    color: "#1a1a1a"
  },
  filterButtons: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    flexWrap: "wrap"
  },
  filterBtn: {
    padding: "10px 20px",
    background: "#f0f0f0",
    border: "2px solid #ddd",
    borderRadius: "25px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    transition: "all 0.3s"
  },
  filterBtnActive: {
    background: "#ff6b35",
    color: "#fff",
    borderColor: "#ff6b35"
  },
  classesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "30px",
    padding: "60px 40px",
    maxWidth: "1400px",
    margin: "0 auto"
  },
  classCard: {
    padding: "25px",
    background: "#fff",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    transition: "all 0.3s"
  },
  classHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "start",
    marginBottom: "15px"
  },
  className: {
    fontSize: "22px",
    fontWeight: "bold",
    margin: 0,
    color: "#1a1a1a"
  },
  classType: {
    background: "#ff6b35",
    color: "#fff",
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold"
  },
  instructor: {
    margin: "10px 0",
    color: "#666",
    fontWeight: "bold"
  },
  detail: {
    margin: "8px 0",
    color: "#666",
    fontSize: "14px"
  },
  capacityBar: {
    width: "100%",
    height: "8px",
    background: "#e0e0e0",
    borderRadius: "10px",
    overflow: "hidden",
    margin: "15px 0"
  },
  capacityFill: {
    height: "100%",
    background: "#ff6b35"
  },
  capacity: {
    fontSize: "13px",
    color: "#666",
    margin: "8px 0 15px"
  },
  premiumTag: {
    background: "#ffcc00",
    color: "#000",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "10px",
    fontWeight: "bold",
    letterSpacing: "1px"
  },
  price: {
    fontSize: "18px",
    fontWeight: "bold",
    color: "#ff6b35",
    margin: "10px 0"
  },
  enrollBtn: {
    width: "100%",
    padding: "12px",
    background: "#1a1a1a",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    transition: "all 0.3s"
  },
  enrollBtnFull: {
    background: "#999",
    cursor: "not-allowed"
  },
  waitlistBtn: {
    background: "#f59e0b",
    color: "#fff",
    cursor: "default"
  },
  bookedBtn: {
    background: "#2e7d32",
    color: "#fff",
    cursor: "default"
  },
  waitlistActionBtn: {
    background: "#f59e0b",
    color: "#fff"
  },
  viewToggleBtn: {
    padding: "10px 25px",
    background: "#eee",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "0.3s"
  },
  viewToggleBtnActive: {
    background: "#1a1a1a",
    color: "#fff"
  },
  scheduleView: {
    padding: "40px",
    maxWidth: "1400px",
    margin: "0 auto",
    overflowX: "auto"
  },
  scheduleGrid: {
    display: "flex",
    gap: "20px",
    minWidth: "1000px"
  },
  dayColumn: {
    flex: 1,
    background: "#fff",
    borderRadius: "10px",
    padding: "15px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.05)"
  },
  dayHeader: {
    textAlign: "center",
    paddingBottom: "15px",
    borderBottom: "2px solid #ff6b35",
    marginBottom: "15px",
    color: "#1a1a1a"
  },
  sessionList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  scheduleItem: {
    padding: "10px",
    background: "#f9f9f9",
    borderRadius: "5px",
    borderLeft: "4px solid #ff6b35"
  },
  scheduleTime: {
    fontSize: "12px",
    color: "#666",
    fontWeight: "bold"
  },
  scheduleName: {
    margin: "5px 0",
    fontSize: "14px",
    fontWeight: "600",
    color: "#1a1a1a"
  },
  scheduleTag: {
    fontSize: "10px",
    padding: "2px 6px",
    borderRadius: "4px",
    color: "#fff",
    textTransform: "uppercase"
  },
  bookedBadge: {
    display: "block",
    marginTop: "5px",
    fontSize: "11px",
    color: "#2e7d32",
    fontWeight: "bold"
  },
  noClasses: {
    textAlign: "center",
    fontSize: "12px",
    color: "#999",
    marginTop: "20px"
  }
};

export default Classes;
