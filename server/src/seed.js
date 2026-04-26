import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDatabase } from './config/db.js';
import { Course } from './models/Course.js';
import { User } from './models/User.js';

dotenv.config();

const courses = [
  {
    title: 'RHCSA Foundations: Linux Command Line',
    slug: 'rhcsa-foundations-linux-command-line',
    description: 'Build confidence with Linux files, directories, users, groups, permissions, and package basics.',
    price: 1999,
    level: 'Beginner',
    category: 'Linux Administration',
    duration: '3 weeks',
    modules: [
      { title: 'Command Line Basics', lessons: [
        { title: 'Working with files and directories', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Practice pwd, ls, cp, mv, rm, find, and grep.' },
        { title: 'Package management basics', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Understand rpm, dnf, repositories, and updates.' }
      ]},
      { title: 'Users and Permissions', lessons: [
        { title: 'Users, groups, and sudo', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Create users, groups, and sudo access safely.' },
        { title: 'Permissions and ACLs', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Work with chmod, chown, umask, and setfacl.' }
      ]}
    ]
  },
  {
    title: 'RHCSA Server Operations Lab',
    slug: 'rhcsa-server-operations-lab',
    description: 'Practice systemd, SELinux, firewalld, storage, LVM, and service troubleshooting in lab format.',
    price: 2999,
    level: 'Intermediate',
    category: 'RHCSA Exam Prep',
    duration: '5 weeks',
    modules: [
      { title: 'Services and Security', lessons: [
        { title: 'Managing systemd services', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Start, stop, enable, disable, and troubleshoot services.' },
        { title: 'SELinux and firewall basics', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Resolve port and context issues safely.' }
      ]},
      { title: 'Storage Administration', lessons: [
        { title: 'Partitions and filesystems', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Create partitions, filesystems, and persistent mounts.' },
        { title: 'LVM practice lab', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Create PVs, VGs, LVs, and extend storage.' }
      ]}
    ]
  },
  {
    title: 'Linux Infrastructure Troubleshooting',
    slug: 'linux-infrastructure-troubleshooting',
    description: 'A practical troubleshooting course for junior system administrators and technical support roles.',
    price: 2499,
    level: 'Advanced',
    category: 'Infrastructure Support',
    duration: '4 weeks',
    modules: [
      { title: 'Troubleshooting Workflow', lessons: [
        { title: 'Logs and diagnostics', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Use journalctl, systemctl, dmesg, and log files.' },
        { title: 'Network checks', videoUrl: 'https://www.youtube.com/embed/fHgk7aDGn_4', content: 'Use ip, ss, ping, dig, curl, and firewall checks.' }
      ]}
    ]
  }
];

await connectDatabase();
await Course.deleteMany({});
await Course.insertMany(courses);

const adminPasswordHash = await bcrypt.hash('Admin@12345', 12);
await User.findOneAndUpdate(
  { email: 'admin@rhcsa.local' },
  { name: 'Vugar Admin', email: 'admin@rhcsa.local', passwordHash: adminPasswordHash, role: 'admin', isVerified: true },
  { upsert: true, new: true }
);

console.log('Seed completed. Admin login: admin@rhcsa.local / Admin@12345');
process.exit(0);
