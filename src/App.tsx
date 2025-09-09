import { useState } from "react";
import students from "../data.json";
import { LockIcon } from "./components/LockIcon";
import { Button } from "./components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { recommendStudents } from "./lib/utils";

export interface Student {
  id: number;
  name: string;
  major: string;
  languages: string[];
  frameworks: string[];
  workWith: string[];
  dontWorkWith: string[];
}

export interface Team {
  id: number;
  name: string;
  members: Student[];
}

const showPos = Intl.NumberFormat('en-US', {
  signDisplay: "always"
})

function App() {
  const [members, setMembers] = useState<Student[]>([]);

  const recommendations = recommendStudents(students, members);

  function removeFromTeam(id: number) {
    setMembers(m => m.filter(mem => mem.id !== id));
  }

  function addToTeam(member: Student) {
    setMembers(m => m.concat(member));
  }

  return (
    <div className="team-members">
      <h2 className="text-3xl font-bold leading-tight mb-4">Build a Team</h2>
      <Table>
        <TableCaption>List of all students</TableCaption>
        <TableHeader className="bg-slate-900">
          <TableRow className="hover:bg-slate-900">
            <TableHead className="text-white"></TableHead>
            <TableHead className="text-white">Student Name</TableHead>
            <TableHead className="text-white">Major</TableHead>
            <TableHead className="text-white">Languages</TableHead>
            <TableHead className="text-white">Frameworks</TableHead>
            <TableHead className="text-white">Work With</TableHead>
            <TableHead className="text-white">Don't Work With</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map(member => {
            return (
              <TableRow className="bg-slate-100" key={member.id}>
                <TableCell>
                  <Button size="icon" onClick={() => removeFromTeam(member.id)}>
                    <LockIcon locked />
                    <span className="sr-only">Remove student</span>
                  </Button></TableCell>
                <TableCell>{member.name}</TableCell>
                <TableCell>{member.major}</TableCell>
                <TableCell>{member.languages.join(", ")}</TableCell>
                <TableCell>{member.frameworks.join(", ")}</TableCell>
                <TableCell>{member.workWith.join(", ")}</TableCell>
                <TableCell>{member.dontWorkWith.join(", ")}</TableCell>
              </TableRow>
            )
          })}
          {recommendations.map(member => {

            return (
              <TableRow key={member.id}>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => addToTeam(member)}>
                    <LockIcon />
                  </Button>
                </TableCell>
                <TableCell>{member.name} {members.length > 0 && `(${showPos.format(member.score)})`}</TableCell>
                <TableCell>{member.major}</TableCell>
                <TableCell>{member.languages.join(", ")}</TableCell>
                <TableCell>{member.frameworks.join(", ")}</TableCell>
                <TableCell>{member.workWith.join(", ")}</TableCell>
                <TableCell>{member.dontWorkWith.join(", ")}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export default App
