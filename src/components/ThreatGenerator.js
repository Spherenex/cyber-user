





// // src/components/ThreatGenerator.js
// import React, { useState } from "react";
// import { Player } from "@lottiefiles/react-lottie-player";
// import "../styles/ThreatGenerator.css";

// // Utils
// import { generateRandomIP } from "../utils/firewall-utils";

// // Firebase (sender app)
// import { auth, db } from "../firebase";
// import { ref, push, set, update, serverTimestamp } from "firebase/database";

// const ThreatGenerator = ({ onThreatGenerated }) => {
//   const [threatTypes, setThreatTypes] = useState({
//     WLAN: { selected: false, level: null },
//     TCPIP: { selected: false, level: null },
//     HTTP: { selected: false, level: null },
//     Firewall: { selected: false, level: null },
//     DoS: { selected: false, level: null },
//   });

//   const [generatedIP, setGeneratedIP] = useState(null);
//   const [alertVisible, setAlertVisible] = useState(false); // after generate
//   const [sentVisible, setSentVisible] = useState(false);   // after send
//   const [threatGenerated, setThreatGenerated] = useState(false);
//   const [lastThreatKey, setLastThreatKey] = useState(null);
//   const [sending, setSending] = useState(false);
//   const [sent, setSent] = useState(false); // hide "Send Hacking" once sent

//   const handleCheckboxChange = (type, level) => {
//     setThreatTypes((prev) => ({
//       ...prev,
//       [type]: { ...prev[type], selected: true, level },
//     }));
//   };

//   const selectedThreats = () =>
//     Object.entries(threatTypes)
//       .filter(([, v]) => v.selected && v.level)
//       .map(([k, v]) => ({ type: k, level: v.level }));

//   const generateThreat = async () => {
//     const hasSelected = Object.values(threatTypes).some((t) => t.selected);
//     if (!hasSelected) {
//       alert("Please select at least one threat type");
//       return;
//     }

//     const ip = generateRandomIP();
//     setGeneratedIP(ip);
//     setAlertVisible(true);
//     setSentVisible(false);
//     setSent(false); // reset for a new run
//     setTimeout(() => setAlertVisible(false), 2500);
//     setThreatGenerated(true);

//     try {
//       const user = auth.currentUser;
//       if (!user) {
//         console.warn("No authenticated user; cannot store threat.");
//         return;
//       }
//       const key = push(ref(db, `users/${user.uid}/threats`)).key;
//       setLastThreatKey(key);

//       await set(ref(db, `users/${user.uid}/threats/${key}`), {
//         ip,
//         types: selectedThreats(),            // [{ type, level }, ...]
//         status: "generated",
//         createdAt: Date.now(),               // client ms for quick sort
//         createdAtServer: serverTimestamp(),  // trusted server time
//       });
//     } catch (err) {
//       console.error("Failed to store generated threat:", err);
//     }
//   };

//   const sendHacking = async () => {
//     if (!threatGenerated || !generatedIP) {
//       alert("Please generate a threat first");
//       return;
//     }

//     setSending(true);
//     try {
//       const user = auth.currentUser;

//       // 1) Mark per-user record as sent
//       if (user && lastThreatKey) {
//         await update(ref(db, `users/${user.uid}/threats/${lastThreatKey}`), {
//           status: "sent",
//           sentAt: serverTimestamp(),
//         });
//       }

//       // 2) Fan-out to a global inbox so the receiver can read it
//       const inboxKey = push(ref(db, "incomingThreats")).key;
//       await set(ref(db, `incomingThreats/${inboxKey}`), {
//         ip: generatedIP,
//         types: selectedThreats(),
//         status: "sent",
//         sentAt: serverTimestamp(),
//         fromUid: user ? user.uid : null,   // optional metadata
//         sourceKey: lastThreatKey || null,  // optional metadata
//       });

//       // Optional callback to parent (if you still use it locally)
//       onThreatGenerated?.({
//         ip: generatedIP,
//         types: selectedThreats(),
//         threatKey: lastThreatKey,
//         inboxKey,
//       });

//       // UI: show success + hide button
//       setSent(true);
//       setSentVisible(true);
//       setTimeout(() => setSentVisible(false), 3000);
//     } catch (err) {
//       console.error("Failed to send threat:", err);
//     } finally {
//       setSending(false);
//     }
//   };

//   return (
//     <div className="threat-generator">
//       <div className="threat-header">
//         <div className="threat-title">
//           <h2>Threat Generator</h2>
//           <span className="subtitle">Select threat parameters to initiate</span>
//         </div>
//         <div className="animation-container">
//           <Player
//             autoplay
//             loop
//             src="https://assets4.lottiefiles.com/packages/lf20_puciaact.json"
//             style={{ height: "150px", width: "100%" }}
//           />
//         </div>
//       </div>

//       {alertVisible && (
//         <div className="alert-message success">
//           <i className="fas fa-check-circle" />
//           Threat successfully generated.
//         </div>
//       )}

//       {sentVisible && (
//         <div className="alert-message success">
//           <i className="fas fa-check-circle" />
//           Threat sent successfully.
//         </div>
//       )}

//       <div className="threat-protocols">
//         {Object.keys(threatTypes).map((type) => (
//           <div key={type} className="protocol-card">
//             <div className="protocol-header">
//               <h3>
//                 {type === "TCPIP" ? "TCP/IP" : type === "DoS" ? "Denial of Service" : type}
//               </h3>
//               <div className="protocol-icon">
//                 <i
//                   className={`fas ${
//                     type === "WLAN"
//                       ? "fa-wifi"
//                       : type === "TCPIP"
//                       ? "fa-network-wired"
//                       : type === "HTTP"
//                       ? "fa-globe"
//                       : type === "DoS"
//                       ? "fa-ban"
//                       : "fa-shield-alt"
//                   }`}
//                 />
//               </div>
//             </div>

//             <div className="level-selector">
//               {["Advisory", "Warning", "Critical"].map((level) => (
//                 <div key={level} className="level-option">
//                   <input
//                     type="checkbox"
//                     id={`${type}-${level}`}
//                     checked={threatTypes[type].level === level}
//                     onChange={() => handleCheckboxChange(type, level)}
//                   />
//                   <label htmlFor={`${type}-${level}`}>{level}</label>
//                 </div>
//               ))}
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="threat-actions">
//         <button className="generate-button" onClick={generateThreat}>
//           Generate Threat
//         </button>

//         {generatedIP && (
//           <div className="ip-display">
//             <span className="ip-label">Generated Threat IP:</span>
//             <span className="ip-value">{generatedIP}</span>

//             {!sent && (
//               <button
//                 className="send-hack-button"
//                 onClick={sendHacking}
//                 disabled={sending}
//                 title={sending ? "Sending..." : "Send Hacking"}
//               >
//                 <i className="fas fa-bug" /> {sending ? "Sending..." : "Send Hacking"}
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ThreatGenerator;




import React, { useEffect, useState } from "react";
import { Player } from "@lottiefiles/react-lottie-player";
import "../styles/ThreatGenerator.css";

// Utils
import { generateRandomIP } from "../utils/firewall-utils";

// Firebase (sender app)
import { auth, db } from "../firebase";
import {
  ref,
  push,
  set,
  update,
  serverTimestamp,
  onValue,
  off,
} from "firebase/database";

const TOTAL_FIREWALLS = 4;

const ThreatGenerator = ({ onThreatGenerated }) => {
  const [threatTypes, setThreatTypes] = useState({
    WLAN: { selected: false, level: null },
    TCPIP: { selected: false, level: null },
    HTTP: { selected: false, level: null },
    Firewall: { selected: false, level: null },
    DoS: { selected: false, level: null },
  });

  const [generatedIP, setGeneratedIP] = useState(null);
  const [alertVisible, setAlertVisible] = useState(false); // after generate
  const [sentVisible, setSentVisible] = useState(false);   // after send
  const [threatGenerated, setThreatGenerated] = useState(false);
  const [lastThreatKey, setLastThreatKey] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false); // hide "Send Hacking" once sent

  // 🔎 New: listen for the receiver's result
  const [inboxKey, setInboxKey] = useState(null);
  const [preOptCount, setPreOptCount] = useState(null); // number or null

  const handleCheckboxChange = (type, level) => {
    setThreatTypes((prev) => ({
      ...prev,
      [type]: { ...prev[type], selected: true, level },
    }));
  };

  const selectedThreats = () =>
    Object.entries(threatTypes)
      .filter(([, v]) => v.selected && v.level)
      .map(([k, v]) => ({ type: k, level: v.level }));

  // Attach a listener to /incomingThreats/{inboxKey}/preOptimizationBreachedCount
  useEffect(() => {
    if (!inboxKey) return;

    const countRef = ref(
      db,
      `incomingThreats/${inboxKey}/preOptimizationBreachedCount`
    );

    const unsub = onValue(countRef, (snap) => {
      const val = snap.val();
      if (typeof val === "number") {
        setPreOptCount(val);
      }
    });

    // cleanup when inboxKey changes/unmounts
    return () => off(countRef);
  }, [inboxKey]);

  const generateThreat = async () => {
    const hasSelected = Object.values(threatTypes).some((t) => t.selected);
    if (!hasSelected) {
      alert("Please select at least one threat type");
      return;
    }

    const ip = generateRandomIP();
    setGeneratedIP(ip);
    setAlertVisible(true);
    setSentVisible(false);
    setSent(false); // reset for a new run
    setPreOptCount(null);
    setInboxKey(null);
    setTimeout(() => setAlertVisible(false), 2500);
    setThreatGenerated(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        console.warn("No authenticated user; cannot store threat.");
        return;
      }
      const key = push(ref(db, `users/${user.uid}/threats`)).key;
      setLastThreatKey(key);

      await set(ref(db, `users/${user.uid}/threats/${key}`), {
        ip,
        types: selectedThreats(),
        status: "generated",
        createdAt: Date.now(),
        createdAtServer: serverTimestamp(),
      });
    } catch (err) {
      console.error("Failed to store generated threat:", err);
    }
  };

  const sendHacking = async () => {
    if (!threatGenerated || !generatedIP) {
      alert("Please generate a threat first");
      return;
    }

    setSending(true);
    try {
      const user = auth.currentUser;

      // 1) Mark per-user record as sent (optional but nice)
      if (user && lastThreatKey) {
        await update(ref(db, `users/${user.uid}/threats/${lastThreatKey}`), {
          status: "sent",
          sentAt: serverTimestamp(),
        });
      }

      // 2) Fan-out to a global inbox so the receiver can read it
      const newInboxKey = push(ref(db, "incomingThreats")).key;
      await set(ref(db, `incomingThreats/${newInboxKey}`), {
        ip: generatedIP,
        types: selectedThreats(),
        status: "sent",
        sentAt: serverTimestamp(),
        fromUid: user ? user.uid : null,
        sourceKey: lastThreatKey || null,
      });

      setInboxKey(newInboxKey); // start listening for preOptimizationBreachedCount

      // Optional callback to a parent
      onThreatGenerated?.({
        ip: generatedIP,
        types: selectedThreats(),
        threatKey: lastThreatKey,
        inboxKey: newInboxKey,
      });

      // UI: show success + hide button
      setSent(true);
      setSentVisible(true);
      setTimeout(() => setSentVisible(false), 3000);
    } catch (err) {
      console.error("Failed to send threat:", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="threat-generator">
      <div className="threat-header">
        <div className="threat-title">
          <h2>Threat Generator</h2>
          <span className="subtitle">Select threat parameters to initiate</span>
        </div>
        <div className="animation-container">
          <Player
            autoplay
            loop
            src="https://assets4.lottiefiles.com/packages/lf20_puciaact.json"
            style={{ height: "150px", width: "100%" }}
          />
        </div>
      </div>

      {alertVisible && (
        <div className="alert-message success">
          <i className="fas fa-check-circle" />
          Threat successfully generated.
        </div>
      )}

      {sentVisible && (
        <div className="alert-message success">
          <i className="fas fa-check-circle" />
          Threat sent successfully.
        </div>
      )}

      <div className="threat-protocols">
        {Object.keys(threatTypes).map((type) => (
          <div key={type} className="protocol-card">
            <div className="protocol-header">
              <h3>
                {type === "TCPIP" ? "TCP/IP" : type === "DoS" ? "Denial of Service" : type}
              </h3>
              <div className="protocol-icon">
                <i
                  className={`fas ${
                    type === "WLAN"
                      ? "fa-wifi"
                      : type === "TCPIP"
                      ? "fa-network-wired"
                      : type === "HTTP"
                      ? "fa-globe"
                      : type === "DoS"
                      ? "fa-ban"
                      : "fa-shield-alt"
                  }`}
                />
              </div>
            </div>

            <div className="level-selector">
              {["Advisory", "Warning", "Critical"].map((level) => (
                <div key={level} className="level-option">
                  <input
                    type="checkbox"
                    id={`${type}-${level}`}
                    checked={threatTypes[type].level === level}
                    onChange={() => handleCheckboxChange(type, level)}
                  />
                  <label htmlFor={`${type}-${level}`}>{level}</label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="threat-actions">
        <button className="generate-button" onClick={generateThreat}>
          Generate Threat
        </button>

        {generatedIP && (
          <div className="ip-display">
            <span className="ip-label">Generated Threat IP:</span>
            <span className="ip-value">{generatedIP}</span>

            {!sent && (
              <button
                className="send-hack-button"
                onClick={sendHacking}
                disabled={sending}
                title={sending ? "Sending..." : "Send Hacking"}
              >
                <i className="fas fa-bug" /> {sending ? "Sending..." : "Send Hacking"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Result panel once receiver posts back preOptimizationBreachedCount */}
      {inboxKey && preOptCount !== null && (
        <div className="result-panel">
          <div className="result-title">
            <i className="fas fa-info-circle" /> Threat Result
          </div>
          <div className="result-row">
            <span>Pre-optimization breached:</span>
            <strong>
              {preOptCount} / {TOTAL_FIREWALLS}
            </strong>
          </div>
          <div className={`result-status ${preOptCount === TOTAL_FIREWALLS ? "ok" : "warn"}`}>
            {preOptCount === TOTAL_FIREWALLS
              ? "Threat fully breached."
              : "Threat not reached completely."}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreatGenerator;
