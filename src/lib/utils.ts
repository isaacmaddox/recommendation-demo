import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Student } from "../App";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export type StudentWithExtraData = Student & {
    why: {
        reason: string;
        weight: number;
    }[];
    score: number;
};

export function getSetting(key: string, fallback: number) {
    const item = localStorage.getItem(key);
    if (item) return Number(item);
    localStorage.setItem(key, String(fallback));
    return fallback;
}

export function recommendStudents(students: Student[], team: Student[]): StudentWithExtraData[] {
    const WORK_WITH_WEIGHT = getSetting("WORK_WITH_WEIGHT", 7);
    const EXPERIENCE_WEIGHT = getSetting("EXPERIENCE_WEIGHT", 5);
    const MAJOR_WEIGHT = getSetting("MAJOR_WEIGHT", 2);

    const studentsNotOnTeam = students.filter((s) => !team.find((st) => st.id == s.id)).map<StudentWithExtraData>((s) => ({ ...s, why: [], score: 0 }));

    let multipleOfSameMajor = false;
    const majors: string[] = [];
    for (const teamMember of team) {
        if (majors.includes(teamMember.major)) {
            multipleOfSameMajor = true;
        } else {
            majors.push(teamMember.major);
        }
    }

    const recommendations = studentsNotOnTeam.sort((studentA, studentB) => {
        /**
         * 1. Match similar programming languages and frameworks
         *   a. Try to get a team ALL familiar with langauge or framework
         * 2. Don't fill a team with 4 people of the same major
         *   a. Try to get a good mix. If 2 people on the team are the same major
         *      then bump them down
         * 3. Don't pair people if they are in the dontWorkWith list
         * 4. Prioritize people if they are in the workWith list
         */
        let aWeight: number = 0;
        let bWeight: number = 0;
        const common_experiences: Record<string, number> = {};

        for (const teamMember of team) {
            // If want to work together
            if (teamMember.workWith.includes(studentA.name)) {
                studentA.why.push({ weight: WORK_WITH_WEIGHT, reason: `${teamMember.name} wants to work with` });
                aWeight += WORK_WITH_WEIGHT;
            }

            if (teamMember.workWith.includes(studentB.name)) {
                studentB.why.push({ weight: WORK_WITH_WEIGHT, reason: `${teamMember.name} wants to work with` });
                bWeight += WORK_WITH_WEIGHT;
            }

            if (studentA.workWith.includes(teamMember.name)) {
                studentA.why.push({ weight: WORK_WITH_WEIGHT, reason: `Wants to work with ${teamMember.name}` });
                aWeight += WORK_WITH_WEIGHT;
            }

            if (studentB.workWith.includes(teamMember.name)) {
                studentB.why.push({ weight: WORK_WITH_WEIGHT, reason: `Wants to work with ${teamMember.name}` });
                bWeight += WORK_WITH_WEIGHT;
            }

            // If not want to work together
            if (teamMember.dontWorkWith.includes(studentA.name)) {
                studentA.why.push({ weight: WORK_WITH_WEIGHT * -1, reason: `${teamMember.name} does not want to work with` });
                aWeight -= WORK_WITH_WEIGHT;
            }

            if (teamMember.dontWorkWith.includes(studentB.name)) {
                studentB.why.push({ weight: WORK_WITH_WEIGHT * -1, reason: `${teamMember.name} does not want to work with` });
                bWeight -= WORK_WITH_WEIGHT;
            }

            if (studentA.dontWorkWith.includes(teamMember.name)) {
                studentA.why.push({ weight: WORK_WITH_WEIGHT * -1, reason: `Does not want to work with ${teamMember.name}` });
                aWeight -= WORK_WITH_WEIGHT;
            }

            if (studentB.dontWorkWith.includes(teamMember.name)) {
                studentB.why.push({ weight: WORK_WITH_WEIGHT * -1, reason: `Does not want to work with ${teamMember.name}` });
                bWeight -= WORK_WITH_WEIGHT;
            }

            // Try to mix majors
            if (teamMember.major === studentA.major) {
                if (multipleOfSameMajor) {
                    studentA.why.push({ weight: MAJOR_WEIGHT * -1, reason: "Has a similar major" });
                    aWeight -= MAJOR_WEIGHT;
                } else {
                    studentA.why.push({ weight: MAJOR_WEIGHT, reason: "Has a similar major" });
                    aWeight += MAJOR_WEIGHT;
                }
            }

            if (teamMember.major === studentB.major) {
                if (multipleOfSameMajor) {
                    studentB.why.push({ weight: MAJOR_WEIGHT * -1, reason: "Has a similar major" });
                    bWeight -= MAJOR_WEIGHT;
                } else {
                    studentB.why.push({ weight: MAJOR_WEIGHT, reason: "Has a similar major" });
                    bWeight += MAJOR_WEIGHT;
                }
            }

            // Match experience
            for (const experience of teamMember.languages.concat(teamMember.frameworks)) {
                if (!common_experiences[experience]) {
                    common_experiences[experience] = 1;
                } else {
                    common_experiences[experience] += 1;
                }
            }
        }

        // Match experience pt. 2 electric boogaloo
        for (const [experience, weight] of Object.entries(common_experiences)) {
            if (studentA.languages.concat(studentA.frameworks).includes(experience)) {
                studentA.why.push({ weight: EXPERIENCE_WEIGHT * weight, reason: `Has experience with ${experience}` });
                aWeight += EXPERIENCE_WEIGHT * weight;
            }
            if (studentB.languages.concat(studentB.frameworks).includes(experience)) {
                studentB.why.push({ weight: EXPERIENCE_WEIGHT * weight, reason: `Has experience with ${experience}` });
                bWeight += EXPERIENCE_WEIGHT * weight;
            }
        }

        studentA.score = aWeight;
        studentB.score = bWeight;

        return (bWeight - aWeight) * 2 - studentB.name.split(" ")[1].localeCompare(studentA.name.split(" ")[1]);
    });

    return recommendations.map((student) => {
        return {
            ...student,
            why: student.why.reduce<StudentWithExtraData["why"]>((acc, current) => {
                if (acc.find((w) => w.reason === current.reason)) {
                    return acc;
                } else {
                    return acc.concat(current);
                }
            }, []),
        };
    });
}
