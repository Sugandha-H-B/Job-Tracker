const companies = [
  "Infosys","TCS","Wipro","Accenture","Capgemini","Cognizant",
  "IBM","Oracle","SAP","Dell",
  "Amazon","Flipkart","Swiggy","Razorpay","PhonePe","Paytm",
  "Zoho","Freshworks","Juspay","CRED",
  "Zerodha Labs","Finverse Technologies","CodeNest AI",
  "ByteKart Solutions","StackMint","CloudBridge Systems"
];

const roles = [
  "SDE Intern",
  "Graduate Engineer Trainee",
  "Junior Backend Developer",
  "Frontend Intern",
  "QA Intern",
  "Data Analyst Intern",
  "Java Developer (0-1)",
  "Python Developer (Fresher)",
  "React Developer (1-3)"
];

const locations = ["Bangalore","Hyderabad","Chennai","Pune","Mumbai","Gurgaon"];
const modes = ["Remote","Hybrid","Onsite"];
const experienceLevels = ["Fresher","0-1","1-3","3-5"];
const sources = ["LinkedIn","Naukri","Indeed"];
const salaries = [
  "3–5 LPA",
  "6–10 LPA",
  "10–18 LPA",
  "₹15k–₹40k/month Internship"
];

const skillPool = [
  "JavaScript","React","Node.js","Java","Python",
  "SQL","MongoDB","AWS","Docker","REST APIs"
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomSkills() {
  return skillPool.sort(() => 0.5 - Math.random()).slice(0, 4);
}

const jobs = Array.from({ length: 60 }, (_, i) => ({
  id: i + 1,
  title: randomItem(roles),
  company: randomItem(companies),
  location: randomItem(locations),
  mode: randomItem(modes),
  experience: randomItem(experienceLevels),
  skills: randomSkills(),
  source: randomItem(sources),
  postedDaysAgo: Math.floor(Math.random() * 11),
  salaryRange: randomItem(salaries),
  applyUrl: "https://careers." + randomItem(companies).toLowerCase().replace(/\s/g,'') + ".com/job/" + (i+1),
  description:
`We are looking for motivated engineers to join our growing team.
You will work on scalable backend/frontend systems and collaborate with cross-functional teams.
Strong problem-solving skills and willingness to learn are essential.
Exposure to modern tech stacks is a plus.`
}));
