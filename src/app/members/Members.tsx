"use client";

import MemberCard from "../components/MemberCard";


import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Member } from '../types/member';
import type { Alumni } from '../types/alumni';

interface Props {
    fontClass1?: string
    fontClass2?: string
}

export default function Members({ fontClass1, fontClass2 }: Props) {
    const [membersData, setMembersData] = useState<Member[]>([])
    const [alumniData, setAlumniData] = useState<Alumni[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<unknown>(null);

    const membersRanking = {
        'President': 1,
        'Vice President': 2,
        'Music Director': 3,
        'Assistant Music Director': 4,
        'Treasurer': 5,
        'Social Chair/Secretary': 6,
        'Social Chair': 7,
        'Secretary': 8,
    };

    async function fetchMembers() {
        const { data, error } = await supabase
            .from<'members', Member>('members')
            .select('*');

        if (error) {
            console.error('Error fetching members:', error);
            setError(error);
            setLoading(false);
            return;
        }

        const sorted = (data ?? []).sort((a, b) => {
            const orderA = membersRanking[a.position as keyof typeof membersRanking] ?? Infinity;
            const orderB = membersRanking[b.position as keyof typeof membersRanking] ?? Infinity;

            if (orderA !== orderB) {
                return orderA - orderB;
            }

            if (a.year !== b.year) {
                return a.year - b.year;
            }

            // Sort alphabetically by last_name (case-insensitive)
            return a.last_name.localeCompare(b.last_name, undefined, { sensitivity: 'base' });
        });

        setMembersData(sorted);
        setLoading(false);
    }

    async function fetchAlumni() {
        const { data, error } = await supabase
            .from('alumni')
            .select('*');

        if (error) {
            console.error('Error fetching alumni:', error);
            throw error;
        }

        const sorted = (data ?? []).sort((a, b) => {
            if (a.year !== b.year) {
                return a.year - b.year; // older year first
            }
            // same year → compare last names alphabetically, case-insensitive
            return a.last_name.localeCompare(b.last_name, undefined, { sensitivity: 'base' });
        });

        setAlumniData(sorted);
    }


    useEffect(() => {
            fetchMembers();
            fetchAlumni();
        }, []);

        if (loading) {
            return <div></div>
        }

        if (error) {
            return <div>Error loading data: {error instanceof Error ? error.message : 'Unknown error'}</div>
        }

        return (
            <div>
                {/* Members Section */}
                <div className="w-full h-full flex flex-col items-center text-center pb-10">
                    <div
                        style={{
                            backgroundImage:
                                "linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2)), url('/professional_background.jpg')",
                            backgroundRepeat: 'no-repeat',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            width: '100%',
                            height: '200px',
                        }}
                        className="flex items-center justify-center text-white text-6xl"
                    >
                        <h1 className={fontClass1}>Current Members</h1>
                    </div>
                    <br />
                    <br />
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full lg:w-[90%] px-4 py-6 md:gap-x-2 lg:gap-x-8 xl:gap-x-16">
                        {membersData?.map((member) => (
                            <MemberCard
                                key={member.key}
                                first_name={member.first_name}
                                last_name={member.last_name}
                                image={member.image_url || '/anonymous.png'}
                                position={member.position || ''}
                                year={member.year}
                            />
                        ))}
                    </div>
                </div>
                {/* Alumni Section */}
                <div>
                    <h2 className={fontClass2 + ' text-chai-dark-blue text-5xl font-bold mb-4 text-decoration-line: underline flex items-center justify-center'}>Alumni</h2>
                    <div className={fontClass1 + ' flex flex-col items-center text-center pb-10 text-chai-dark-blue text-xl'}>
                        {alumniData?.map((alumni) => (
                            <div key={alumni.id}>{alumni.first_name} {alumni.last_name} ({alumni.year})</div>
                        ))}
                    </div>
                </div>
            </div>
        )
    }