import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, CarFront, CheckCircle2, Clock3, MapPin, ParkingCircle, Plus,
  ShieldCheck, Ticket, X, History, Building2,
  RefreshCw, ChevronDown, Languages, Sun, Moon
} from "lucide-react";

const API = (import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5000/api`).replace(/\/$/, "");
const GUEST_BOOKINGS_KEY = "smartpark_guest_bookings_v1";
const BROWSER_ID_KEY = "smartpark_browser_id_v1";
function getBrowserId() {
  let id = window.localStorage.getItem(BROWSER_ID_KEY);
  if (!id) { id = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`; window.localStorage.setItem(BROWSER_ID_KEY, id); }
  return id;
}
function urlBase64ToUint8Array(value) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)));
}
const translations = {
  en: {
    findParking:"Find parking", myBookings:"My bookings", smartParking:"SMART PARKING · HYDERABAD", heroTitle:"Arrive with a", heroTitleAccent:"space waiting.", heroDesc:"Choose a property, check live parking availability and reserve a space for the time you need. No login or registration required.", liveSlots:"Live slot availability", noLogin:"No login required", findSpace:"FIND YOUR SPACE", chooseLocation:"Choose a location", chooseLocationDesc:"Select a property to view its live parking availability.", activeLocations:"active locations", parkingLevels:"parking levels", liveAvailability:"LIVE PARKING AVAILABILITY", parkingLevel:"Parking level", lastChecked:"Last checked", autoRefresh:"auto refresh 5 sec", totalSpaces:"Total spaces", acrossLevels:"Across all levels", available:"Available", readyReserve:"Ready to reserve", bookedOccupied:"Booked / occupied", currentlyReserved:"Currently reserved", selectedLevel:"Selected level", spaces:"spaces", of:"of", availableSpaces:"spaces available on this level", booked:"Booked", selected:"Selected", howLong:"How long do you need this space?", timerStarts:"Your parking timer starts as soon as the booking is confirmed.", min30:"30 min", hour1:"1 hour", hours2:"2 hours", hours3:"3 hours", custom:"Custom", customDuration:"Custom duration (minutes)", selectSlot:"Select an available slot", chooseGreen:"Choose a green slot to continue", bookFor:"Book for", noLoginNote:"No login required. You can extend your booking later or end parking early.", yourActivity:"YOUR ACTIVITY", everyBooking:"Every booking made from this browser is saved here, including active and completed bookings.", noBookings:"No bookings yet", noBookingsDesc:"Your confirmed reservations will appear here after you book a space.", reference:"BOOKING REFERENCE", quickReminder:"A quick reminder", gotIt:"Got it", goBack:"Go Back", cancelPrevious:"Cancel Previous Booking & Continue", processing:"Processing…", bookingConfirmed:"Booking confirmed!", bookingSuccessText:"Your parking slot is booked successfully.", bookingLimit:"Booking limit reached", cancelLimit:"You already have 2 active bookings at this location. Cancel one previous booking to continue.", selectLanguage:"Language", appearance:"Appearance", lightMode:"Light mode", darkMode:"Dark mode", settings:"Settings", browserNotifications:"Browser notifications", notificationDescription:"5-minute, 1-minute and expiry reminders", enableNotifications:"Enable", disableNotifications:"Disable", waiting:"Please wait…", availableLabel:"Available", slotBooked:"Booked", slotSelected:"Selected", active:"Active", expired:"Expired", cancelled:"Cancelled", completed:"Completed", extend30:"+30 min", extend1:"+1 hour", extend2:"+2 hours", customExtension:"Custom extension (minutes)", addTime:"Add time", endParking:"End parking", cancelBooking:"Cancel booking", removeHistory:"Remove from history", started:"Started", ends:"Ends", timeRemaining:"Time remaining", activeBookingLabel:"ACTIVE BOOKING", remaining:"remaining", selectLocation:"Select a location", chooseDuration:"Choose your parking duration, then confirm your booking."
  },
  te: {
    findParking:"పార్కింగ్ కనుగొనండి", myBookings:"నా బుకింగ్‌లు", smartParking:"స్మార్ట్ పార్కింగ్ · హైదరాబాద్", heroTitle:"మీరు చేరేసరికి", heroTitleAccent:"పార్కింగ్ సిద్ధం.", heroDesc:"ప్రాంతాన్ని ఎంచుకుని, అందుబాటులో ఉన్న పార్కింగ్‌ను చూసి మీకు కావలసిన సమయానికి స్థలాన్ని బుక్ చేసుకోండి. లాగిన్ అవసరం లేదు.", liveSlots:"లైవ్ పార్కింగ్ లభ్యత", noLogin:"లాగిన్ అవసరం లేదు", findSpace:"పార్కింగ్ కనుగొనండి", chooseLocation:"ప్రాంతాన్ని ఎంచుకోండి", chooseLocationDesc:"లైవ్ పార్కింగ్ లభ్యతను చూడటానికి ప్రదేశాన్ని ఎంచుకోండి.", activeLocations:"క్రియాశీల ప్రదేశాలు", parkingLevels:"పార్కింగ్ అంతస్తులు", liveAvailability:"లైవ్ పార్కింగ్ లభ్యత", parkingLevel:"పార్కింగ్ అంతస్తు", lastChecked:"చివరిగా తనిఖీ", autoRefresh:"5 సెకన్లకు ఆటో రిఫ్రెష్", totalSpaces:"మొత్తం స్థలాలు", acrossLevels:"అన్ని అంతస్తుల్లో", available:"ఖాళీగా ఉన్నాయి", readyReserve:"బుక్ చేయడానికి సిద్ధం", bookedOccupied:"బుక్ / ఆక్రమించబడినవి", currentlyReserved:"ప్రస్తుతం రిజర్వ్ చేయబడ్డాయి", selectedLevel:"ఎంచుకున్న అంతస్తు", spaces:"స్థలాలు", of:"లో", availableSpaces:"ఈ అంతస్తులో ఖాళీ స్థలాలు", booked:"బుక్ అయింది", selected:"ఎంచుకున్నారు", howLong:"మీకు ఎంతసేపు పార్కింగ్ కావాలి?", timerStarts:"బుకింగ్ నిర్ధారించిన వెంటనే టైమర్ ప్రారంభమవుతుంది.", min30:"30 నిమిషాలు", hour1:"1 గంట", hours2:"2 గంటలు", hours3:"3 గంటలు", custom:"కస్టమ్", customDuration:"కస్టమ్ సమయం (నిమిషాలు)", selectSlot:"ఖాళీ స్థలాన్ని ఎంచుకోండి", chooseGreen:"కొనసాగించడానికి ఆకుపచ్చ స్థలాన్ని ఎంచుకోండి", bookFor:"బుక్ చేయండి", noLoginNote:"లాగిన్ అవసరం లేదు. తర్వాత సమయాన్ని పొడిగించవచ్చు లేదా ముందుగానే ముగించవచ్చు.", yourActivity:"మీ కార్యకలాపాలు", everyBooking:"ఈ బ్రౌజర్‌లో చేసిన అన్ని బుకింగ్‌లు ఇక్కడ కనిపిస్తాయి.", noBookings:"ఇంకా బుకింగ్‌లు లేవు", noBookingsDesc:"మీ బుకింగ్‌లు ఇక్కడ కనిపిస్తాయి.", reference:"బుకింగ్ రిఫరెన్స్", quickReminder:"గమనిక", gotIt:"సరే", goBack:"వెనక్కి", cancelPrevious:"మునుపటి బుకింగ్ రద్దు చేసి కొనసాగించండి", processing:"ప్రాసెస్ అవుతోంది…", bookingConfirmed:"బుకింగ్ నిర్ధారించబడింది!", bookingSuccessText:"మీ పార్కింగ్ స్థలం విజయవంతంగా బుక్ చేయబడింది.", bookingLimit:"బుకింగ్ పరిమితి చేరుకుంది", cancelLimit:"ఈ ప్రదేశంలో ఇప్పటికే 2 యాక్టివ్ బుకింగ్‌లు ఉన్నాయి. కొనసాగించడానికి ఒకదాన్ని రద్దు చేయండి.", selectLanguage:"భాష", appearance:"రూపం", lightMode:"లైట్ మోడ్", darkMode:"డార్క్ మోడ్", settings:"సెట్టింగ్‌లు", browserNotifications:"బ్రౌజర్ నోటిఫికేషన్‌లు", notificationDescription:"5 నిమిషాలు, 1 నిమిషం మరియు గడువు గుర్తుచేసే సందేశాలు", enableNotifications:"ప్రారంభించండి", disableNotifications:"ఆపివేయండి", waiting:"దయచేసి వేచి ఉండండి…", availableLabel:"ఖాళీ", slotBooked:"బుక్ అయింది", slotSelected:"ఎంచుకున్నారు", active:"యాక్టివ్", expired:"గడువు ముగిసింది", cancelled:"రద్దు", completed:"పూర్తయింది", extend30:"+30 నిమి", extend1:"+1 గంట", extend2:"+2 గంటలు", customExtension:"కస్టమ్ పొడిగింపు (నిమిషాలు)", addTime:"సమయం జోడించండి", endParking:"పార్కింగ్ ముగించండి", cancelBooking:"బుకింగ్ రద్దు", removeHistory:"చరిత్ర నుంచి తొలగించండి", started:"ప్రారంభం", ends:"ముగింపు", timeRemaining:"మిగిలిన సమయం", activeBookingLabel:"యాక్టివ్ బుకింగ్", remaining:"మిగిలి ఉంది", selectLocation:"ప్రదేశాన్ని ఎంచుకోండి", chooseDuration:"పార్కింగ్ సమయాన్ని ఎంచుకుని బుకింగ్ నిర్ధారించండి."
  },
  ur: {
    findParking:"پارکنگ تلاش کریں", myBookings:"میری بکنگز", smartParking:"اسمارٹ پارکنگ · حیدرآباد", heroTitle:"آپ پہنچیں تو", heroTitleAccent:"جگہ تیار ہو۔", heroDesc:"مقام منتخب کریں، دستیاب پارکنگ دیکھیں اور مطلوبہ وقت کے لیے جگہ بک کریں۔ لاگ اِن ضروری نہیں۔", liveSlots:"لائیو پارکنگ دستیابی", noLogin:"لاگ اِن ضروری نہیں", findSpace:"پارکنگ تلاش کریں", chooseLocation:"مقام منتخب کریں", chooseLocationDesc:"لائیو پارکنگ دستیابی دیکھنے کے لیے مقام منتخب کریں۔", activeLocations:"فعال مقامات", parkingLevels:"پارکنگ لیولز", liveAvailability:"لائیو پارکنگ دستیابی", parkingLevel:"پارکنگ لیول", lastChecked:"آخری جانچ", autoRefresh:"ہر 5 سیکنڈ خودکار تازہ کاری", totalSpaces:"کل جگہیں", acrossLevels:"تمام لیولز میں", available:"دستیاب", readyReserve:"بکنگ کے لیے تیار", bookedOccupied:"بک / زیر استعمال", currentlyReserved:"فی الحال محفوظ", selectedLevel:"منتخب لیول", spaces:"جگہیں", of:"میں سے", availableSpaces:"اس لیول پر دستیاب جگہیں", booked:"بک شدہ", selected:"منتخب", howLong:"آپ کو کتنی دیر کے لیے جگہ چاہیے؟", timerStarts:"بکنگ کی تصدیق ہوتے ہی ٹائمر شروع ہوگا۔", min30:"30 منٹ", hour1:"1 گھنٹہ", hours2:"2 گھنٹے", hours3:"3 گھنٹے", custom:"حسبِ ضرورت", customDuration:"حسبِ ضرورت مدت (منٹ)", selectSlot:"دستیاب جگہ منتخب کریں", chooseGreen:"جاری رکھنے کے لیے سبز جگہ منتخب کریں", bookFor:"بک کریں", noLoginNote:"لاگ اِن ضروری نہیں۔ آپ بعد میں وقت بڑھا یا پارکنگ ختم کر سکتے ہیں۔", yourActivity:"آپ کی سرگرمی", everyBooking:"اس براؤزر سے کی گئی بکنگز یہاں محفوظ ہوں گی۔", noBookings:"ابھی کوئی بکنگ نہیں", noBookingsDesc:"آپ کی تصدیق شدہ بکنگ یہاں نظر آئے گی۔", reference:"بکنگ حوالہ", quickReminder:"یاد دہانی", gotIt:"ٹھیک ہے", goBack:"واپس", cancelPrevious:"پچھلی بکنگ منسوخ کرکے جاری رکھیں", processing:"عمل جاری ہے…", bookingConfirmed:"بکنگ کی تصدیق ہوگئی!", bookingSuccessText:"آپ کی پارکنگ کی جگہ کامیابی سے بک ہوگئی ہے۔", bookingLimit:"بکنگ کی حد مکمل", cancelLimit:"اس مقام پر پہلے ہی 2 فعال بکنگز ہیں۔ جاری رکھنے کے لیے ایک پچھلی بکنگ منسوخ کریں۔", selectLanguage:"زبان", appearance:"ظاہری انداز", lightMode:"لائٹ موڈ", darkMode:"ڈارک موڈ", settings:"ترتیبات", browserNotifications:"براؤزر نوٹیفکیشنز", notificationDescription:"5 منٹ، 1 منٹ اور میعاد ختم ہونے کی یاددہانی", enableNotifications:"فعال کریں", disableNotifications:"غیر فعال کریں", waiting:"براہ کرم انتظار کریں…", availableLabel:"دستیاب", slotBooked:"بک شدہ", slotSelected:"منتخب", active:"فعال", expired:"میعاد ختم", cancelled:"منسوخ", completed:"مکمل", extend30:"+30 منٹ", extend1:"+1 گھنٹہ", extend2:"+2 گھنٹے", customExtension:"حسبِ ضرورت اضافہ (منٹ)", addTime:"وقت بڑھائیں", endParking:"پارکنگ ختم کریں", cancelBooking:"بکنگ منسوخ", removeHistory:"ہسٹری سے ہٹائیں", started:"شروع", ends:"اختتام", timeRemaining:"باقی وقت", activeBookingLabel:"فعال بکنگ", remaining:"باقی", selectLocation:"مقام منتخب کریں", chooseDuration:"پارکنگ کا وقت منتخب کرکے بکنگ کی تصدیق کریں۔"
  }
};

function readGuestBookings() {
  try {
    const value = JSON.parse(window.localStorage.getItem(GUEST_BOOKINGS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function writeGuestBookings(bookings) {
  try { window.localStorage.setItem(GUEST_BOOKINGS_KEY, JSON.stringify(bookings)); } catch { /* storage may be disabled */ }
}
function formatRemaining(endTime, now) {
  const totalSeconds = Math.max(0, Math.floor((new Date(endTime).getTime() - now) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":");
}
function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "—";
}

export default function App() {
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState("");
  const [floorId, setFloorId] = useState("");
  const [selected, setSelected] = useState("");
  const [bookings, setBookings] = useState(readGuestBookings);
  const [, setGuestBookings] = useState(readGuestBookings);
  const [tab, setTab] = useState("customer");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [durationChoice, setDurationChoice] = useState("60");
  const [customDuration, setCustomDuration] = useState("90");
  const [popup, setPopup] = useState(null);
  const [heroWave, setHeroWave] = useState(0);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [selectedOldBooking, setSelectedOldBooking] = useState("");
  const [buttonOffset, setButtonOffset] = useState({ x: 0, y: 0 });
  const [language, setLanguage] = useState(() => window.localStorage.getItem("smartpark_language") || "en");
  const [theme, setTheme] = useState(() => window.localStorage.getItem("smartpark_theme") || "light");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [floorMenuOpen, setFloorMenuOpen] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(() => window.localStorage.getItem("smartpark_push_enabled") === "true");
  const [pushBusy, setPushBusy] = useState(false);
  const t = key => translations[language]?.[key] || translations.en[key] || key;
  useEffect(() => { window.localStorage.setItem("smartpark_language", language); document.documentElement.lang = language; document.documentElement.dir = language === "ur" ? "rtl" : "ltr"; }, [language]);
  useEffect(() => { window.localStorage.setItem("smartpark_theme", theme); }, [theme]);
  useEffect(() => {
    if ("serviceWorker" in navigator && (window.isSecureContext || window.location.hostname === "localhost")) {
      navigator.serviceWorker.register("/sw.js").catch(error => console.error("SmartPark service worker registration failed:", error));
    }
  }, []);

  async function enablePushNotifications() {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) throw new Error("This browser does not support web push notifications.");
      if (!(window.isSecureContext || window.location.hostname === "localhost")) throw new Error("Notifications require HTTPS, or localhost during development.");
      if (Notification.permission === "denied") {
        throw new Error("Notifications are blocked for this site. In Chrome, click the site controls icon beside the address bar, open Site settings, change Notifications to Allow, then try Enable again.");
      }
      const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Notifications were not allowed. To enable them later, open Chrome Site settings for this site and set Notifications to Allow.");
      }
      const { publicKey } = await request("/push/public-key");
      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
      await request("/push/subscribe", { method: "POST", body: JSON.stringify({ browserId: getBrowserId(), subscription: subscription.toJSON(), guestTokens: readGuestBookings().filter(item => item.guestToken).map(item => item.guestToken) }) });
      window.localStorage.setItem("smartpark_push_enabled", "true");
      setPushEnabled(true);
      setNotice("Browser notifications enabled. SmartPark will remind you before your bookings expire.");
    } catch (error) {
      setNotice(error.message || "Could not enable browser notifications.");
    } finally { setPushBusy(false); }
  }

  async function disablePushNotifications() {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      const registration = await navigator.serviceWorker?.getRegistration("/sw.js");
      const subscription = await registration?.pushManager?.getSubscription();
      await request("/push/unsubscribe", { method: "POST", body: JSON.stringify({ browserId: getBrowserId(), endpoint: subscription?.endpoint }) });
      await subscription?.unsubscribe();
      window.localStorage.setItem("smartpark_push_enabled", "false");
      setPushEnabled(false);
      setNotice("SmartPark browser notifications are disabled.");
    } catch (error) { setNotice(error.message); }
    finally { setPushBusy(false); }
  }

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  }

  async function refresh({ quiet = false } = {}) {
    if (quiet) setRefreshing(true);
    try {
      const active = await request("/locations");
      setLocations(active);
      const savedBookings = readGuestBookings();
      setGuestBookings(savedBookings);
      setBookings(savedBookings);
      setLocationId(current => active.some(location => location.id === current) ? current : (active[0]?.id || ""));
      setLastUpdated(new Date());
    } catch (error) {
      if (!quiet) setNotice(`Could not connect to the backend: ${error.message}. Check the backend terminal and MongoDB connection.`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    refresh();
    const timer = window.setInterval(() => refresh({ quiet: true }), 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // When My bookings is opened, smoothly bring its section into view.
  useEffect(() => {
    if (tab !== "history") return;
    const timer = window.setTimeout(() => {
      document.getElementById("my-bookings-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [tab]);



  const activeMainBookings = bookings.filter(item => item.status === "confirmed" && new Date(item.estimatedDeparture).getTime() > now);
  const location = locations.find(item => item.id === locationId);
  const floor = location?.floors.find(item => item.id === floorId) || location?.floors[0];
  useEffect(() => {
    if (location?.floors?.length) setFloorId(location.floors[0].id);
    setSelected("");
  }, [locationId]);

  const locationStats = useMemo(() => {
    const slots = location?.floors?.flatMap(item => item.slots) || [];
    const available = slots.filter(slot => slot.status === "available").length;
    return { total: slots.length, available, occupied: slots.length - available };
  }, [location]);
  const floorStats = useMemo(() => {
    const slots = floor?.slots || [];
    const available = slots.filter(slot => slot.status === "available").length;
    return { total: slots.length, available, occupied: slots.length - available };
  }, [floor]);
  const available = floorStats.available;
  const selectedDuration = durationChoice === "custom" ? Number(customDuration) : Number(durationChoice);
  const durationValid = Number.isInteger(selectedDuration) && selectedDuration >= 1 && selectedDuration <= 720;

  function getActiveBookingsForLocation(locationKey) {
    const current = readGuestBookings();
    return current.filter(item => item.locationId === locationKey && item.status === "confirmed" && new Date(item.estimatedDeparture).getTime() > Date.now());
  }

  async function book(skipLimit = false) {
    if (!selected || !location || !floor || !durationValid || (bookingBusy && !skipLimit)) return;
    const activeAtLocation = getActiveBookingsForLocation(location.id);
    if (!skipLimit && activeAtLocation.length >= 2) {
      setSelectedOldBooking(activeAtLocation[0]?.id || "");
      setPopup({
        type: "booking-limit",
        title: "Booking limit reached",
        message: "You already have 2 active bookings at this location. Cancel one previous booking to continue.",
        activeBookings: activeAtLocation
      });
      return;
    }
    setBookingBusy(true);
    try {
      const booking = await request("/bookings", {
        method: "POST",
        body: JSON.stringify({ locationId: location.id, floorId: floor.id, slotId: selected, durationMinutes: selectedDuration, browserId: getBrowserId(), guestTokens: readGuestBookings().filter(item => item.guestToken).map(item => item.guestToken) })
      });
      // Save every successful booking in this browser's history.
      // A guestToken is used for guest bookings, but authenticated bookings
      // may not include one and should still appear in My bookings.
      const nextGuestBookings = [booking, ...readGuestBookings().filter(item => item.id !== booking.id)];
      writeGuestBookings(nextGuestBookings);
      setGuestBookings(nextGuestBookings);
      setBookings(nextGuestBookings);
      setNotice("");
      setPopup({
        title: "Booking confirmed!",
        message: `Your parking slot ${booking.slotId} is booked for ${selectedDuration} minutes.`,
        reference: booking.reference,
        reminder: "Leaving early? Please cancel your booking from My bookings so someone else can use the slot."
      });
      setSelected("");
      await refresh({ quiet: true });
    } catch (error) {
      setNotice(error.message);
      await refresh({ quiet: true });
    } finally { setBookingBusy(false); }
  }

  async function cancelPreviousAndBook() {
    const activeAtLocation = getActiveBookingsForLocation(location?.id);
    const previous = activeAtLocation.find(item => item.id === selectedOldBooking) || activeAtLocation[0];
    if (!previous) { setPopup(null); await book(true); return; }
    setBookingBusy(true);
    try {
      await request(`/bookings/${previous.id}/cancel`, { method: "PATCH", body: JSON.stringify(previous.guestToken ? { guestToken: previous.guestToken } : {}) });
      const next = readGuestBookings().map(item => item.id === previous.id ? { ...item, status: "cancelled", estimatedDeparture: new Date().toISOString() } : item);
      writeGuestBookings(next); setGuestBookings(next); setBookings(next); setPopup(null);
      setNotice(`Previous booking ${previous.reference} cancelled. Confirming your new booking…`);
      await book(true);
    } catch (error) {
      setNotice(`Your previous booking was not cancelled. No new booking was created. ${error.message}`);
    } finally { setBookingBusy(false); await refresh({ quiet: true }); }
  }

  function handleBookPointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    setButtonOffset({ x: Math.max(-7, Math.min(7, dx * 0.08)), y: Math.max(-5, Math.min(5, dy * 0.12)) });
  }

  async function extendBooking(booking, extraMinutes) {
    try {
      const updated = await request(`/bookings/${booking.id}/extend`, {
        method: "POST",
        body: JSON.stringify({ extraMinutes, ...(booking.guestToken ? { guestToken: booking.guestToken } : {}) })
      });
      const next = readGuestBookings().map(item => item.id === booking.id ? { ...item, ...updated, guestToken: item.guestToken || booking.guestToken } : item);
      writeGuestBookings(next);
      setGuestBookings(next);
      setBookings(next);
      setNotice(`Parking extended by ${extraMinutes} minutes. New end time: ${formatDate(updated.estimatedDeparture)}.`);
    } catch (error) {
      setNotice(error.message);
      await refresh({ quiet: true });
    }
  }

  async function endBooking(booking) {
    try {
      await request(`/bookings/${booking.id}/end`, {
        method: "POST",
        body: JSON.stringify(booking.guestToken ? { guestToken: booking.guestToken } : {})
      });
      if (booking.guestToken) {
        const next = readGuestBookings().map(item => item.id === booking.id ? { ...item, status: "completed", estimatedDeparture: new Date().toISOString() } : item);
        writeGuestBookings(next);
        setGuestBookings(next);
        setBookings(next);
      } else {
        await refresh({ quiet: true });
      }
      setNotice("Parking ended. The slot is now available for the next customer.");
      await refresh({ quiet: true });
    } catch (error) {
      setNotice(error.message);
      await refresh({ quiet: true });
    }
  }

  async function cancelBooking(booking) {
    try {
      await request(`/bookings/${booking.id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify(booking.guestToken ? { guestToken: booking.guestToken } : {})
      });
      const cancelledAt = new Date().toISOString();
      const next = readGuestBookings().map(item => item.id === booking.id ? { ...item, status: "cancelled", estimatedDeparture: cancelledAt } : item);
      writeGuestBookings(next);
      setGuestBookings(next);
      setBookings(next);
      setNotice("Booking cancelled and the slot is available again.");
      await refresh({ quiet: true });
    } catch (error) { setNotice(error.message); }
  }

  function removeHistoryBooking(booking) {
    const next = readGuestBookings().filter(item => item.id !== booking.id);
    writeGuestBookings(next);
    setGuestBookings(next);
    setBookings(next);
    setNotice("Booking removed from this browser's history. The reservation record in the parking system is not deleted.");
  }

  function selectSlot(slot) {
    if (slot.status !== "available") return;
    setSelected(current => current === slot.id ? "" : slot.id);
    setPopup({
      title: selected === slot.id ? "Slot selection cleared" : "Parking slot selected",
      message: selected === slot.id ? `You have unselected ${slot.id}.` : `${slot.id} is selected at ${location?.name}. Choose your parking duration, then confirm your booking.`,
      reminder: ""
    });
  }

  function chooseLocation(id) {
    setLocationId(id);
    setSelected("");
    setTab("customer");
    window.setTimeout(() => document.getElementById("parking-selection")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  return <div className={`app-shell theme-${theme}`} data-language={language}>
    <header className="topbar">
      <div className="settings-wrap"><a className="settings-brand-logo" href="#top" aria-label="SmartPark home"><span className="settings-brand-icon"><ParkingCircle size={22}/></span><span className="settings-brand-word">smart<span>park</span></span></a><button className={`settings-toggle ${settingsOpen ? "open" : ""}`} aria-label={t("settings")} aria-expanded={settingsOpen} onClick={() => setSettingsOpen(value => !value)}><ChevronDown size={17}/></button>{settingsOpen && <div className="settings-glass"><strong>{t("settings")}</strong><label><Languages size={15}/>{t("selectLanguage")}<select value={language} onChange={event => setLanguage(event.target.value)}><option value="en">English</option><option value="te">తెలుగు</option><option value="ur">اردو</option></select></label><div className="theme-switch"><span>{t("appearance")}</span><button className={theme === "light" ? "chosen" : ""} onClick={() => setTheme("light")}><Sun size={14}/>{t("lightMode")}</button><button className={theme === "dark" ? "chosen" : ""} onClick={() => setTheme("dark")}><Moon size={14}/>{t("darkMode")}</button></div><div className="push-settings"><span><strong>{t("browserNotifications")}</strong><small>{t("notificationDescription")}</small></span><button type="button" className={pushEnabled ? "chosen" : ""} disabled={pushBusy} onClick={pushEnabled ? disablePushNotifications : enablePushNotifications}>{pushBusy ? t("waiting") : pushEnabled ? t("disableNotifications") : t("enableNotifications")}</button></div></div>}</div>
      <nav>
        <button className={tab === "customer" ? "nav-active" : ""} onClick={() => setTab("customer")}>{t("findParking")}</button>
        <button className={tab === "history" ? "nav-active" : ""} onClick={() => setTab("history")}>{t("myBookings")}{bookings.length > 0 ? ` (${bookings.length})` : ""}</button>
      </nav>

    </header>
    <main id="top">
      <section className="hero">
        <div><div className="eyebrow"><ShieldCheck size={14} /> {t("smartParking")}</div><h1>{t("heroTitle")}<br /><span>{t("heroTitleAccent")}</span></h1><p>{t("heroDesc")}</p><div className="hero-points"><span><CheckCircle2 size={16} /> {t("liveSlots")}</span><span><CheckCircle2 size={16} /> {t("noLogin")}</span></div></div>
        <div className="hero-card hero-card-image"><button type="button" className="hero-art-button" onClick={() => setHeroWave(value => value + 1)} aria-label="Activate SmartPark live wave effect"><img src="/parking-hero.png" alt="Your parking, simplified — SmartPark live slot refresh every five seconds" />{heroWave > 0 && <span className="hero-wave-layer" key={heroWave} aria-hidden="true"><i /><i /><i /></span>}</button></div>
      </section>
      {notice && <div className={`notice ${notice.toLowerCase().startsWith("booking cancelled") ? "notice-cancelled" : ""}`} role="status"><span>{notice}</span><button aria-label="Dismiss notification" onClick={() => setNotice("")}><X size={16} /></button></div>}
      {popup && <div className="modal-backdrop" role="presentation" onClick={() => setPopup(null)}>
        <section className="confirmation-modal" role="dialog" aria-modal="true" aria-labelledby="popup-title" onClick={event => event.stopPropagation()}>
          <button className="modal-close" aria-label="Close" onClick={() => setPopup(null)}><X size={18} /></button>
          <div className={`modal-check ${popup.type === "booking-limit" ? "modal-warning-icon" : ""}`}>{popup.type === "booking-limit" ? <Clock3 size={30} /> : <CheckCircle2 size={30} />}</div>
          <h2 id="popup-title">{popup.type === "booking-limit" ? t("bookingLimit") : popup.reference ? t("bookingConfirmed") : popup.title}</h2>
          <p>{popup.type === "booking-limit" ? t("cancelLimit") : popup.reference ? `${t("bookingSuccessText")} ${popup.message.includes("minutes") ? popup.message.split(".")[0].split("booked for ")[1] || "" : ""}` : popup.message}</p>
          {popup.type === "booking-limit" && <div className="limit-bookings">{popup.activeBookings.map(item => <label key={item.id} className={`limit-booking-option ${selectedOldBooking === item.id ? "is-selected" : ""}`}><input type="radio" name="old-booking" value={item.id} checked={selectedOldBooking === item.id} onChange={() => setSelectedOldBooking(item.id)} /><span><strong>{item.reference}</strong><small>{item.locationName} · Slot {item.slotId}</small></span><b>{formatRemaining(item.estimatedDeparture, now)}</b></label>)}</div>}
          {popup.reference && <div className="modal-reference"><small>{t("reference")}</small><strong>{popup.reference}</strong></div>}
          {popup.reminder && <div className="modal-reminder"><strong>{t("quickReminder")}</strong><span>{popup.reminder}</span></div>}
          {popup.type === "booking-limit" ? <><button className="primary-button modal-action" disabled={!selectedOldBooking || bookingBusy} onClick={cancelPreviousAndBook}>{bookingBusy ? t("processing") : t("cancelPrevious")}</button><button className="modal-secondary-action" disabled={bookingBusy} onClick={() => setPopup(null)}>{t("goBack")}</button></> : <button className="primary-button modal-action" onClick={() => setPopup(null)}>{t("gotIt")}</button>}
        </section>
      </div>}
      {loading ? <div className="loading">Loading SmartPark…</div> : tab === "customer" ? <section className="content-section">
        <div className="section-heading"><div><div className="eyebrow">{t("findSpace")}</div><h2>{t("chooseLocation")}</h2><p>{t("chooseLocationDesc")}</p></div><div className="customer-tools"><div className="count-chip">{locations.length} {t("activeLocations")}</div></div></div>
        {activeMainBookings.length > 0 && <div className="main-active-bookings" aria-label="Active parking bookings">{activeMainBookings.map(item => <div className="main-active-booking" key={item.id}><span className="main-active-label"><Clock3 size={16}/><b>{t("activeBookingLabel")}</b></span><span className="main-active-location">{item.locationName}</span><span className="main-active-reference">Ref: {item.reference}</span><strong className="main-active-time">{formatRemaining(item.estimatedDeparture, now)} {t("remaining")}</strong></div>)}</div>}
        <div className="location-grid">{locations.map((item, index) => {
          const slots = item.floors.flatMap(itemFloor => itemFloor.slots);
          const free = slots.filter(slot => slot.status === "available").length;
          return <button key={item.id} onClick={() => chooseLocation(item.id)} className={`location-card ${locationId === item.id ? "chosen" : ""}`}><div className={`location-art art-${index % 3}`}><span>{item.type}</span><Building2 size={44} /></div><div className="location-card-body"><h3>{item.name}</h3><p><MapPin size={14} />{item.area}</p><div className="location-meta"><span>{item.floors.length} {t("parkingLevels")}</span><span>{free} / {slots.length} free</span></div></div></button>;
        })}
          {!locations.length && <p>No active parking locations yet. Ask an administrator to activate a location.</p>}</div>
        {location && <div className="parking-panel" id="parking-selection">
          <div className="panel-head"><div><div className="eyebrow">{t("liveAvailability")}</div><h2>{location.name}</h2><p><MapPin size={14} />{location.area}</p></div><div className="floor-picker"><span>{t("parkingLevel")}</span><div className="floor-select-wrap"><button type="button" className={`floor-select-trigger ${floorMenuOpen ? "is-open" : ""}`} aria-haspopup="listbox" aria-expanded={floorMenuOpen} onClick={() => setFloorMenuOpen(value => !value)}><span>{floor?.name || t("parkingLevel")}</span><ChevronDown size={16}/></button>{floorMenuOpen && <div className="floor-select-menu" role="listbox" aria-label={t("parkingLevel")}>{location.floors.map(itemFloor => <button type="button" role="option" aria-selected={floor?.id === itemFloor.id} key={itemFloor.id} className={floor?.id === itemFloor.id ? "selected-floor-option" : ""} onClick={() => { setFloorId(itemFloor.id); setSelected(""); setFloorMenuOpen(false); }}>{itemFloor.name}</button>)}</div>}</div></div></div>
          <div className="live-status"><span><i className="live-dot" /> Live availability</span><small>{lastUpdated ? `${t("lastChecked")} ${lastUpdated.toLocaleTimeString()}` : "Checking…"} · {t("autoRefresh")} <button onClick={() => refresh({ quiet: true })} aria-label="Refresh availability" disabled={refreshing}><RefreshCw size={13} className={refreshing ? "spin" : ""} /></button></small></div>
          <div className="availability-cards">
            <article className="availability-card"><span>{t("totalSpaces")}</span><strong>{locationStats.total}</strong><small>{t("acrossLevels")}</small></article>
            <article className="availability-card available-card"><span>{t("available")}</span><strong>{locationStats.available}</strong><small>{t("readyReserve")}</small></article>
            <article className="availability-card occupied-card"><span>{t("bookedOccupied")}</span><strong>{locationStats.occupied}</strong><small>{t("currentlyReserved")}</small></article>
          </div>
          <div className="floor-availability"><strong>{floor?.name || t("selectedLevel")}</strong><span>{floorStats.available} {t("available")} {t("of")} {floorStats.total} {t("spaces")}</span></div>
          <div className="slot-summary"><span><i className="dot available" /> {t("availableLabel")}</span><span><i className="dot booked" /> {t("slotBooked")}</span><span><i className="dot selected-dot" /> {t("slotSelected")}</span><b>{available} {t("availableSpaces")}</b></div>
          <div className="slot-grid">{floor?.slots.map(slot => <button key={slot.id} disabled={slot.status !== "available"} onClick={() => selectSlot(slot)} className={`slot ${slot.status !== "available" ? "unavailable" : ""} ${selected === slot.id ? "selected" : ""}`}><CarFront size={20} /><span>{slot.id}</span><small>{slot.status === "available" ? t("availableLabel") : t("slotBooked")}</small></button>)}</div>
          <div className="duration-picker"><div><strong>{t("howLong")}</strong><small>{t("timerStarts")}</small></div><div className="duration-options"><button type="button" className={durationChoice === "30" ? "selected-duration" : ""} onClick={() => setDurationChoice("30")}>{t("min30")}</button><button type="button" className={durationChoice === "60" ? "selected-duration" : ""} onClick={() => setDurationChoice("60")}>{t("hour1")}</button><button type="button" className={durationChoice === "120" ? "selected-duration" : ""} onClick={() => setDurationChoice("120")}>{t("hours2")}</button><button type="button" className={durationChoice === "180" ? "selected-duration" : ""} onClick={() => setDurationChoice("180")}>{t("hours3")}</button><button type="button" className={durationChoice === "custom" ? "selected-duration" : ""} onClick={() => setDurationChoice("custom")}>{t("custom")}</button></div>{durationChoice === "custom" && <label className="custom-duration">{t("customDuration")}<input type="number" min="1" max="720" step="1" value={customDuration} onChange={event => setCustomDuration(event.target.value)} /></label>}</div>
          <div className="booking-action"><div><Ticket size={20} /><span><strong>{selected ? `Slot ${selected} selected` : t("selectSlot")}</strong><small>{selected ? `${location.name} · ${floor?.name}` : t("chooseGreen")}</small></span></div><button className="primary-button book-now-button" disabled={!selected || !durationValid || bookingBusy} onMouseMove={handleBookPointerMove} onMouseLeave={() => setButtonOffset({ x: 0, y: 0 })} onClick={() => book(false)} style={{ "--mag-x": `${buttonOffset.x}px`, "--mag-y": `${buttonOffset.y}px` }}>{bookingBusy ? <><span className="button-spinner" /> Booking…</> : <>{t("bookFor")} {durationValid ? (selectedDuration >= 60 ? `${selectedDuration / 60} hr${selectedDuration >= 120 ? "s" : ""}` : `${selectedDuration} min`) : "selected duration"} <ArrowRight size={16} /></>}</button></div>
          <p className="booking-login-note">{t("noLoginNote")}</p>
        </div>}

      </section> : tab === "history" ? <section className="content-section history-page" id="my-bookings-section"><div className="section-heading"><div><div className="eyebrow">{t("yourActivity")}</div><h2>{t("myBookings")}</h2><p>{t("everyBooking")}</p></div><History size={28} /></div><div className="history-glass-container"><div className="history-list">{bookings.length ? bookings.map(booking => <BookingCard key={booking.id} booking={booking} now={now} onExtend={extendBooking} onEnd={endBooking} onCancel={cancelBooking} onRemove={removeHistoryBooking} t={t} />) : <div className="empty-state"><Ticket size={32} /><h3>{t("noBookings")}</h3><p>{t("noBookingsDesc")}</p><button className="primary-button" onClick={() => setTab("customer")}>{t("findParking")}</button></div>}</div></div></section> : null}
    </main>
    <footer className="footer"><span className="brand"><ParkingCircle size={20} /> smart<span className="brand-light">park</span></span><span className="team-credit">Developed by Team <strong><span>AP</span>EX</strong></span></footer>
  </div>;
}

function BookingCard({ booking, now, onExtend, onEnd, onCancel, onRemove, t }) {
  const [customMinutes, setCustomMinutes] = useState("30");
  const active = booking.status === "confirmed" && new Date(booking.estimatedDeparture).getTime() > now;
  const expired = booking.status === "expired" || (booking.status === "confirmed" && !active);
  const removable = booking.status === "cancelled" || booking.status === "completed" || expired;
  const statusLabel = active ? t("active") : expired ? t("expired") : t(booking.status) || booking.status;
  return <article className="history-card booking-history-card">
    <div className="history-icon"><Ticket /></div>
    <div className="history-info"><h3>{booking.locationName}</h3><p>{booking.floorName} · Slot {booking.slotId} · {formatDate(booking.createdAt)}</p><small>{t("reference")}: <strong>{booking.reference}</strong></small><small>{t("started")}: {formatDate(booking.estimatedArrival)} · {t("ends")}: {formatDate(booking.estimatedDeparture)}</small>{active && <div className="booking-countdown"><Clock3 size={15} /><span>{t("timeRemaining")}</span><strong>{formatRemaining(booking.estimatedDeparture, now)}</strong></div>}</div>
    <div className="history-status"><span className={active ? "status-confirmed" : booking.status === "cancelled" ? "status-cancelled" : "status-finished"}>{statusLabel}</span>{active && <div className="booking-controls"><button className="text-button" onClick={() => onExtend(booking, 30)}>{t("extend30")}</button><button className="text-button" onClick={() => onExtend(booking, 60)}>{t("extend1")}</button><button className="text-button" onClick={() => onExtend(booking, 120)}>{t("extend2")}</button><div className="custom-extension"><label>{t("customExtension")}</label><div><input type="number" min="1" max="720" value={customMinutes} onChange={event => setCustomMinutes(event.target.value)} /><button className="text-button" disabled={!Number.isInteger(Number(customMinutes)) || Number(customMinutes) < 1 || Number(customMinutes) > 720} onClick={() => onExtend(booking, Number(customMinutes))}>{t("addTime")}</button></div></div><button className="end-parking-button" onClick={() => onEnd(booking)}>{t("endParking")}</button><button className="text-button cancel-booking-button" onClick={() => onCancel(booking)}>{t("cancelBooking")}</button></div>}{removable && <button className="remove-history-button" onClick={() => onRemove(booking)} title="Remove this inactive booking from your browser history">{t("removeHistory")}</button>}</div>
  </article>;
}

