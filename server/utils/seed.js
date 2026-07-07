/* eslint-disable no-console */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Internship = require('../models/Internship');
const Application = require('../models/Application');

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set in server/.env - cannot seed.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Wiping existing demo data...');

  await Promise.all([User.deleteMany({}), Internship.deleteMany({}), Application.deleteMany({})]);

  const employer = await User.create({
    name: 'Priya Sharma',
    email: 'employer@demo.com',
    password: 'password123',
    role: 'employer',
    companyName: 'Innotech Solutions',
    companyDescription: 'A fast-growing product company building tools for developers.',
    companyWebsite: 'https://innotech.example.com',
    industry: 'Information Technology',
  });

  const student = await User.create({
    name: 'Rahul Verma',
    email: 'student@demo.com',
    password: 'password123',
    role: 'student',
    headline: 'Computer Science Undergrad | Aspiring Full Stack Developer',
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express'],
    location: 'Bengaluru, India',
  });

  const internships = await Internship.insertMany([
    {
      title: 'Frontend Developer Intern',
      employer: employer._id,
      companyName: employer.companyName,
      description: 'Work with our product team to build delightful React interfaces used by thousands of developers daily.',
      responsibilities: ['Build reusable React components', 'Collaborate with designers', 'Write unit tests'],
      requirements: ['Familiarity with React', 'Basic understanding of REST APIs'],
      skillsRequired: ['React', 'JavaScript', 'CSS', 'HTML'],
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      stipend: 15000,
      duration: '6 Months',
      category: 'Web Development',
      openings: 2,
    },
    {
      title: 'Backend Developer Intern (Node.js)',
      employer: employer._id,
      companyName: employer.companyName,
      description: 'Design and build scalable REST APIs powering our core platform using Node.js and MongoDB.',
      responsibilities: ['Build REST APIs', 'Write database schemas', 'Optimize queries'],
      requirements: ['Understanding of Node.js', 'Basic MongoDB knowledge'],
      skillsRequired: ['Node.js', 'Express', 'MongoDB', 'JavaScript'],
      location: 'Remote',
      workMode: 'Remote',
      stipend: 18000,
      duration: '3 Months',
      category: 'Web Development',
      openings: 3,
    },
    {
      title: 'Data Analyst Intern',
      employer: employer._id,
      companyName: employer.companyName,
      description: 'Analyze product usage data to help drive key business decisions.',
      requirements: ['Knowledge of SQL', 'Basic Python or Excel'],
      skillsRequired: ['SQL', 'Python', 'Excel', 'Data Visualization'],
      location: 'Pune, India',
      workMode: 'On-site',
      stipend: 12000,
      duration: '4 Months',
      category: 'Data Science',
      openings: 1,
    },
  ]);

  console.log('Seed complete:');
  console.log(`  Employer login -> email: employer@demo.com  password: password123`);
  console.log(`  Student  login -> email: student@demo.com   password: password123`);
  console.log(`  Created ${internships.length} internships.`);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
