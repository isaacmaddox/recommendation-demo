import { Settings } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import students from "../data.json";
import { AddPlus, EditPencil, TrashEmpty } from "./components/Icons";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "./components/ui/tooltip";
import { getSetting, recommendStudents, type StudentWithExtraData } from "./lib/utils";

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

const showPos = Intl.NumberFormat("en-US", {
    signDisplay: "always",
});

function sortAlphabetical(arr: string[]) {
    return arr.sort((a, b) => a.localeCompare(b));
}

function containsIgnoreCase(object: string | string[], target: string) {
    return typeof object === "string" ? object.toLowerCase().includes(target.toLowerCase()) : object.find((val) => val.toLowerCase().includes(target.toLowerCase()));
}

function App() {
    const [team, setTeam] = useState<Team>({
        id: 1,
        name: "Example Team",
        members: [],
    });
    const [showAllRecommendations, setShowAllRecommendations] = useState(false);
    const [filter, setFilter] = useState("");
    const titleRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    useEffect(() => {
        const cancelDragging = () => setIsDragging(false);
        const startDragging = () => setIsDragging(true);

        document.addEventListener("dragend", cancelDragging);
        document.addEventListener("dragstart", startDragging);

        return () => {
            document.removeEventListener("dragstart", startDragging);
            document.removeEventListener("dragend", cancelDragging);
        };
    }, []);

    function addToTeam(student: Student) {
        setTeam((t) => ({
            ...t,
            members: t.members.concat(student),
        }));
    }

    function removeFromTeam(id: number) {
        setTeam((t) => ({
            ...t,
            members: t.members.filter((m) => m.id !== id),
        }));
    }

    const applySlice = useCallback(
        (students: StudentWithExtraData[]) => {
            if (!showAllRecommendations && !filter.trim()) {
                return students.slice(0, 10);
            } else return students;
        },
        [showAllRecommendations, filter]
    );

    const applyFilter = useCallback(
        (students: StudentWithExtraData[]) => {
            if (filter.trim() === "") return students;
            return students.filter((student) => {
                const search = filter.trim();
                return containsIgnoreCase(student.name, search) || containsIgnoreCase(student.major, search) || containsIgnoreCase(student.languages, search) || containsIgnoreCase(student.frameworks, search);
            });
        },
        [filter]
    );

    return (
        <section className="h-svh py-8 grid grid-rows-[max-content_1fr]">
            <header className="mb-6 pb-6 border-b border-b-slate-300 flex gap-1 items-center">
                <h1 className="sr-only">Build a Team</h1>
                <input
                    ref={titleRef}
                    type="text"
                    className="text-4xl font-extrabold text-slate-900 px-4 -ml-4 py-3 transition-colors duration-100 field-sizing-content rounded-lg outline-3 outline-transparent border border-transparent hover:border-slate-200 focus-visible:border-blue-500 focus-visible:outline-blue-200"
                    value={team.name}
                    onChange={(e) => setTeam((t) => ({ ...t, name: e.target.value }))}
                    onFocus={(e) => e.target.select()}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.currentTarget.blur();
                        }
                    }}
                />
                <Button size="sm" variant="outline" onClick={() => titleRef.current?.focus()}>
                    <EditPencil />
                    Edit
                </Button>
            </header>
            <div className="grid grid-cols-[1fr_332px] gap-6 h-0 min-h-full grid-rows-1">
                <div
                    className="relative self-start rounded-md overflow-clip border border-slate-200"
                    onDrop={(e) => {
                        const student = JSON.parse(e.dataTransfer.getData("application/json"));

                        addToTeam(student);
                        setIsDragging(false);
                    }}
                    onDragEnter={(e) => {
                        if (e.dataTransfer.getData("application/json")) {
                            e.preventDefault();
                        }
                    }}
                    onDragOver={(e) => e.preventDefault()}>
                    {isDragging && (
                        <div className="pointer-events-none absolute inset-0 bg-slate-50/95 z-20 grid place-items-center starting:opacity-0 transition-opacity">
                            <p className="font-semibold text-slate-700">Drop to add student to team</p>
                        </div>
                    )}
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-semibold">Student Name</TableHead>
                                <TableHead className="font-semibold">Major</TableHead>
                                <TableHead className="font-semibold">Programming Languages</TableHead>
                                <TableHead className="font-semibold">Frameworks</TableHead>
                                <TableHead className="w-[60px]">
                                    <span className="sr-only">Action</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {team.members.map((student) => {
                                return (
                                    <TableRow
                                        draggable
                                        onDragStart={(e) => {
                                            e.dataTransfer.effectAllowed = "move";
                                            e.dataTransfer.setData("text/plain", `${student.id}`);
                                        }}
                                        key={student.id}>
                                        <TableCell className="font-semibold text-slate-800">{student.name}</TableCell>
                                        <TableCell className="text-slate-600">{student.major}</TableCell>
                                        <TableCell className="text-slate-600">{sortAlphabetical(student.languages).join(", ")}</TableCell>
                                        <TableCell className="text-slate-600">{sortAlphabetical(student.frameworks).join(", ")}</TableCell>
                                        <TableCell>
                                            <Button variant="destructive.outline" size="icon" onClick={() => removeFromTeam(student.id)}>
                                                <TrashEmpty />
                                                <span className="sr-only">Remove</span>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {team.members.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-sm text-slate-500 italic">
                                        No students in team
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <aside
                    className="h-full overflow-auto px-2"
                    onDrop={(e) => {
                        const studentId = JSON.parse(e.dataTransfer.getData("text/plain"));

                        if (studentId !== "") {
                            removeFromTeam(Number(studentId));
                        }

                        setIsDragging(false);
                    }}
                    onDragEnter={(e) => {
                        e.preventDefault();
                    }}
                    onDragOver={(e) => e.preventDefault()}>
                    <header className="flex gap-2 items-center">
                        <h2 className="text-lg font-bold text-slate-900">Recommended Students</h2>
                        <Button variant={isSettingsOpen ? "default" : "ghost"} size="icon" onClick={() => setIsSettingsOpen(!isSettingsOpen)}>
                            <Settings />
                        </Button>
                    </header>
                    {isSettingsOpen && (
                        <div className="my-3 p-3 bg-slate-50 border rounded-md border-slate-200 starting:opacity-0 transition-colors">
                            <h3 className="text-[1.12rem] text-slate-900 font-semibold">Settings</h3>
                            <p className="text-sm mb-2 text-slate-500">Changes are saved automatically</p>
                            <div>
                                <label htmlFor="WORK_WITH_WEIGHT" className="text-xs text-slate-500">
                                    Work With Weight
                                </label>
                                <Select
                                    defaultValue={getSetting("WORK_WITH_WEIGHT", 5).toString()}
                                    onValueChange={(value) => {
                                        localStorage.setItem("WORK_WITH_WEIGHT", value);
                                    }}>
                                    <SelectTrigger className="w-full bg-white">
                                        <SelectValue placeholder="Select weight" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="0">None</SelectItem>
                                        <SelectItem value="2">Light</SelectItem>
                                        <SelectItem value="5">Medium</SelectItem>
                                        <SelectItem value="7">Heavy</SelectItem>
                                        <SelectItem value="15">Priority</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="mt-2">
                                <label htmlFor="EXPERIENCE_WEIGHT" className="text-xs text-slate-500">
                                    Experience Weight
                                </label>
                                <Select
                                    defaultValue={getSetting("EXPERIENCE_WEIGHT", 5).toString()}
                                    onValueChange={(value) => {
                                        localStorage.setItem("EXPERIENCE_WEIGHT", value);
                                    }}>
                                    <SelectTrigger className="w-full bg-white">
                                        <SelectValue placeholder="Select weight" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="0">None</SelectItem>
                                        <SelectItem value="2">Light</SelectItem>
                                        <SelectItem value="5">Medium</SelectItem>
                                        <SelectItem value="7">Heavy</SelectItem>
                                        <SelectItem value="15">Priority</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="mt-2">
                                <label htmlFor="MAJOR_WEIGHT" className="text-xs text-slate-500">
                                    Major Weight
                                </label>
                                <Select
                                    defaultValue={getSetting("MAJOR_WEIGHT", 5).toString()}
                                    onValueChange={(value) => {
                                        localStorage.setItem("MAJOR_WEIGHT", value);
                                    }}>
                                    <SelectTrigger className="w-full bg-white">
                                        <SelectValue placeholder="Select weight" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="0">None</SelectItem>
                                        <SelectItem value="2">Light</SelectItem>
                                        <SelectItem value="5">Medium</SelectItem>
                                        <SelectItem value="7">Heavy</SelectItem>
                                        <SelectItem value="15">Priority</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button className="mt-3 w-full" size="sm" onClick={() => setIsSettingsOpen(false)}>
                                Apply
                            </Button>
                        </div>
                    )}
                    <div className="my-3 grid grid-cols-[1fr_max-content] gap-2">
                        <Input type="text" placeholder="Filter" value={filter} onChange={(e) => setFilter(e.target.value)} />
                        <Button disabled={filter.trim() === ""} onClick={() => setFilter("")}>
                            Clear
                        </Button>
                    </div>
                    {applySlice(applyFilter(recommendStudents(students, team.members))).map((student) => {
                        return (
                            <div
                                key={student.id}
                                draggable
                                onDragStart={(e) => {
                                    e.dataTransfer.effectAllowed = "move";
                                    e.dataTransfer.setData("application/json", JSON.stringify(student));
                                }}
                                className="p-3 border border-slate-200 rounded-md mb-2 transition-colors cursor-default hover:bg-slate-50 hover:border-slate-300 hover:shadow-sm"
                                aria-labelledby={`recommend-${student.id}`}>
                                <header className="grid grid-cols-[1fr_max-content] grid-rows-[max-content_max-content]">
                                    <h3 id={`recommend-${student.id}`} className="row-start-1 font-semibold text-slate-800">
                                        {student.name} {student.why.length > 0 && <span className="text-slate-500 text-sm">({showPos.format(student.score)})</span>}
                                    </h3>
                                    <p className="row-start-2 text-sm text-slate-600">{student.major}</p>
                                    <Tooltip delayDuration={500}>
                                        <TooltipTrigger asChild>
                                            <Button variant="outline" size="sm" className="row-span-full" onClick={() => addToTeam(student)}>
                                                <AddPlus />
                                                Add
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Or drag and drop</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </header>
                                {student.why.length > 0 && (
                                    <div className="mt-2">
                                        <p className="text-sm font-medium text-slate-800">Criteria:</p>
                                        <ul className="text-xs mt-1 text-slate-600 flex flex-col gap-[.125em]">
                                            {student.why.map((why, idx) => {
                                                return (
                                                    <li key={idx}>
                                                        {why.reason} <span className="text-slate-500">({showPos.format(why.weight)})</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {!filter.trim() && (
                        <Button variant="outline" className="w-full mt-2" onClick={() => setShowAllRecommendations(!showAllRecommendations)}>
                            {showAllRecommendations ? "Show Less" : "Show More"}
                        </Button>
                    )}
                </aside>
            </div>
        </section>
    );
}

export default App;
