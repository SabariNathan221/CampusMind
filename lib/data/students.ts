

export interface Student {
  [key: string]: unknown
  id: string
  name: string
  department: string
  year: number
  gpa: number
  attendance: number
  email: string
  phone: string
  joinYear: number
}

const firstNames = [
  "Rahul","Priya","Amit","Sneha","Vikram","Ananya","Raj","Deepika","Karan","Meera",
  "Arjun","Pooja","Siddharth","Kavya","Rohan","Neha","Aditya","Shreya","Vivek","Pallavi",
  "Nikhil","Divya","Suresh","Rekha","Manoj","Sunita","Ravi","Geeta","Ajay","Seema",
  "Akash","Nisha","Tarun","Riya","Gaurav","Swati","Harish","Mansi","Dinesh","Bharti",
  "Sachin","Tanvi","Pranav","Archana","Yash","Bhavna","Varun","Komal","Ayush","Jyoti",
  "Naveen","Aarti","Kapil","Shweta","Rajesh","Vandana","Mohit","Poonam","Ankur","Lata",
  "Sumit","Preeti","Ashish","Usha","Vikas","Madhu","Hemant","Sarita","Pankaj","Meena",
  "Sanjay","Sudha","Ramesh","Rina","Girish","Tara","Lalit","Sushma","Alok","Savita",
  "Naresh","Anita","Sunil","Radha","Vinod","Kamla","Ramakrishna","Lalitha","Bhaskar","Vijaya",
  "Prasad","Sridevi","Venkat","Padmavathi","Sumanth","Anuradha","Kishore","Madhavi","Balaji","Padma",
]

const lastNames = [
  "Sharma","Patel","Kumar","Gupta","Singh","Reddy","Malhotra","Joshi","Agarwal","Iyer",
  "Verma","Mehta","Shah","Nair","Pillai","Rao","Choudhary","Pandey","Mishra","Tiwari",
  "Sinha","Bose","Das","Roy","Mukherjee","Chakraborty","Banerjee","Ghosh","Sen","Dey",
  "Krishnan","Menon","Suresh","Ramesh","Natarajan","Rajan","Subramanian","Venkatesan","Arumugam","Muthusamy",
  "Patil","Kulkarni","Deshmukh","Joshi","Sawant","Naik","Kadam","Gaikwad","Badhe","Shinde",
]

const departments = ["Computer Science","Electronics","Mechanical","Civil","Mathematics","Physics","Chemistry","Biotechnology","Information Technology","Electrical"]

function pseudo(seed: number, max: number): number {
  
  return Math.abs((seed * 1664525 + 1013904223) & 0x7fffffff) % max
}

export function generateStudents(): Student[] {
  const students: Student[] = []
  const usedNames = new Set<string>()

  for (let i = 0; i < 500; i++) {
    let firstName: string
    let lastName: string
    let fullName: string

    
    let attempt = 0
    do {
      const fi = pseudo(i * 7 + attempt * 3, firstNames.length)
      const li = pseudo(i * 13 + attempt * 5 + 1, lastNames.length)
      firstName = firstNames[fi]
      lastName = lastNames[li]
      fullName = `${firstName} ${lastName}`
      attempt++
    } while (usedNames.has(fullName) && attempt < 20)

    usedNames.add(fullName)

    const deptIdx = pseudo(i * 11, departments.length)
    const department = departments[deptIdx]
    const year = (pseudo(i * 17, 4) + 1)
    const yearOffset = (year - 1) * 2 
    const gpaBase = 50 + pseudo(i * 19, 35) + yearOffset
    const gpa = Math.round(gpaBase) / 10  
    const attendance = 55 + pseudo(i * 23, 46)  
    const joinYear = 2025 - year
    const emailDomain = department.toLowerCase().replace(/\s+/g, "")
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i + 1}@campus.edu`
    const phone = `98${String(pseudo(i * 31, 100000000)).padStart(8, "0")}`

    students.push({
      id: `STU${String(i + 1).padStart(3, "0")}`,
      name: fullName,
      department,
      year,
      gpa,
      attendance,
      email,
      phone,
      joinYear,
    })
  }

  return students
}

export const STUDENTS: Student[] = generateStudents()
