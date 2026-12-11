

export interface Faculty {
  [key: string]: unknown
  id: string
  name: string
  department: string
  designation: string
  subjects: string[]
  experience: number
  rating: number
  email: string
  phone: string
  qualification: string
}

const facultyFirstNames = [
  "Dr. Kumar","Prof. Anita","Dr. Rajesh","Prof. Sunita","Dr. Vikram","Prof. Meera",
  "Dr. Arjun","Prof. Kavita","Dr. Sanjay","Prof. Priya","Dr. Ramesh","Prof. Lalitha",
  "Dr. Venkat","Prof. Sridevi","Dr. Bhaskar","Prof. Usha","Dr. Girish","Prof. Rekha",
  "Dr. Naveen","Prof. Geeta","Dr. Suresh","Prof. Vandana","Dr. Vinod","Prof. Madhu",
  "Dr. Lalit","Prof. Savita","Dr. Pankaj","Prof. Sudha","Dr. Hemant","Prof. Sarita",
  "Dr. Naresh","Prof. Vijaya","Dr. Prasad","Prof. Padmavathi","Dr. Sumanth","Prof. Anuradha",
  "Dr. Kishore","Prof. Madhavi","Dr. Balaji","Prof. Padma","Dr. Ashish","Prof. Swati",
  "Dr. Vivek","Prof. Pallavi","Dr. Nikhil","Prof. Divya","Dr. Aditya","Prof. Shreya",
  "Dr. Varun","Prof. Komal",
]

const lastNames = [
  "Sharma","Verma","Patel","Gupta","Singh","Reddy","Kumar","Iyer","Menon","Rao",
  "Nair","Pillai","Krishnan","Subramanian","Natarajan","Kulkarni","Deshmukh","Patil","Shinde","Naik",
  "Mishra","Pandey","Tiwari","Sinha","Bose","Das","Roy","Mukherjee","Chakraborty","Banerjee",
  "Joshi","Mehta","Shah","Malhotra","Agarwal","Choudhary","Arumugam","Muthusamy","Venkatesan","Narayanan",
  "Saxena","Tandon","Dhawan","Kapoor","Khanna","Bhatia","Anand","Sood","Grover","Chopra",
]

const departments = ["Computer Science","Electronics","Mechanical","Civil","Mathematics","Physics","Chemistry","Biotechnology","Information Technology","Electrical"]

const allSubjects: Record<string, string[]> = {
  "Computer Science": ["Data Structures","Algorithms","Database Systems","OS","Compiler Design","Machine Learning","Web Tech","Computer Networks","Software Engineering","AI","Cloud Computing","Cyber Security"],
  "Electronics": ["Circuit Analysis","Digital Signal Processing","VLSI","Microcontrollers","Embedded Systems","RF Engineering","Analog Electronics","Power Electronics","Control Systems","Comm Systems"],
  "Mechanical": ["Thermodynamics","Fluid Mechanics","Machine Design","Manufacturing","CAD/CAM","Robotics","Strength of Materials","Heat Transfer","Vibrations","Materials Science"],
  "Civil": ["Structural Analysis","Soil Mechanics","Construction Mgmt","Surveying","Hydraulics","Transportation Eng","Environmental Eng","Earthquake Eng","Foundation Eng","Urban Planning"],
  "Mathematics": ["Linear Algebra","Probability & Stats","Calculus","Discrete Math","Number Theory","Topology","Numerical Methods","Graph Theory","Abstract Algebra","Differential Equations"],
  "Physics": ["Quantum Mechanics","Electromagnetism","Optics","Thermodynamics","Nuclear Physics","Classical Mechanics","Statistical Mechanics","Astrophysics","Condensed Matter","Relativity"],
  "Chemistry": ["Organic Chemistry","Inorganic Chemistry","Physical Chemistry","Biochemistry","Analytical Chemistry","Polymer Science","Electrochemistry","Catalysis","Environmental Chemistry","Spectroscopy"],
  "Biotechnology": ["Molecular Biology","Genetics","Cell Biology","Bioinformatics","Bioprocessing","Immunology","Microbiology","Genomics","Proteomics","Bioethics"],
  "Information Technology": ["Information Systems","Software Testing","IT Project Mgmt","ERP Systems","Data Warehousing","Business Intelligence","IT Security","Digital Marketing","E-Commerce","IoT"],
  "Electrical": ["Power Systems","Electric Machines","Control Systems","Power Electronics","High Voltage Eng","Renewable Energy","Smart Grid","Electric Vehicles","Signal Processing","Instrumentation"],
}

const designations = ["Assistant Professor","Associate Professor","Professor","Senior Professor","Head of Department"]
const qualifications = ["M.Tech, PhD","M.E., PhD","MSc, PhD","MBA, PhD","B.Tech, M.Tech, PhD"]

function pseudo(seed: number, max: number): number {
  return Math.abs((seed * 1664525 + 1013904223) & 0x7fffffff) % max
}

export function generateFaculty(): Faculty[] {
  const faculty: Faculty[] = []
  const usedNames = new Set<string>()

  for (let i = 0; i < 100; i++) {
    let fullName: string
    let attempt = 0

    do {
      const fi = pseudo(i * 7 + attempt * 3, facultyFirstNames.length)
      const li = pseudo(i * 13 + attempt * 5 + 1, lastNames.length)
      fullName = `${facultyFirstNames[fi]} ${lastNames[li]}`
      attempt++
    } while (usedNames.has(fullName) && attempt < 20)

    usedNames.add(fullName)

    const deptIdx = pseudo(i * 11, departments.length)
    const department = departments[deptIdx]
    const deptSubjects = allSubjects[department] || allSubjects["Computer Science"]
    const numSubjects = 1 + pseudo(i * 17, 5)  
    const subjects: string[] = []
    for (let j = 0; j < numSubjects; j++) {
      const sub = deptSubjects[pseudo(i * 19 + j * 7, deptSubjects.length)]
      if (!subjects.includes(sub)) subjects.push(sub)
    }

    const experience = 1 + pseudo(i * 23, 30)  
    const ratingBase = 35 + pseudo(i * 29, 15)  
    const rating = ratingBase / 10
    const designation = designations[pseudo(i * 31, designations.length)]
    const qualification = qualifications[pseudo(i * 37, qualifications.length)]
    const email = `faculty${i + 1}@campus.edu`
    const phone = `97${String(pseudo(i * 41, 100000000)).padStart(8, "0")}`

    faculty.push({
      id: `FAC${String(i + 1).padStart(3, "0")}`,
      name: fullName,
      department,
      designation,
      subjects,
      experience,
      rating,
      email,
      phone,
      qualification,
    })
  }

  return faculty
}

export const FACULTY: Faculty[] = generateFaculty()
