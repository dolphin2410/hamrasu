import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://irzabsmohimbxzyofkeb.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyemFic21vaGltYnh6eW9ma2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDM3ODYsImV4cCI6MjA5NjUxOTc4Nn0.Ydl-F-N_Wh_5qucrwLWB3uwol1p1Eiq33bjQtMTa_NU";
const client = createClient(supabaseUrl, supabaseKey);

export class PartyObject {
    leader!: string;
    leader_id!: string;
    leader_verified!: boolean;
    mates!: string[];
    mates_verified!: boolean[];
    mates_ids!: string[];
    professor!: string;
    lecture_name!: string;
    time!: string;
}

export class UserObject {
    user_id!: string;
    name!: string;
    verified!: boolean;
}

export async function registerUser(user_id: string, name: string): Promise<boolean> {
    const { error: membersError } = await client.from('raon_members')
        .insert({ user_id, name })
    
    if (membersError) {
        console.error(membersError)
        return false
    }

    const { error: verificationError } = await client.from('raon_verified')
        .insert({ user_id })

    if (verificationError) {
        console.error(verificationError)
        return false
    }

    return true
}

export async function isUserRegistered(user_id: string): Promise<boolean> {
    const { data, error } = await client
        .from("raon_members")
        .select("*")
        .eq("user_id", user_id);

    if (error) {
        console.error(error)
        return false
    }

    if (!data || data.length === 0) {
        return false
    }

    return true
}

export async function addPartyRecord(professor: string, lecture_name: string, user_id: string, time: string, action: 'join' | 'create'): Promise<boolean> {
    const { error } = await client.from('raon_parties')
        .insert({ professor, lecture_name, user_id, time, action })

    if (error) {
        console.error(error)
        return false
    }

    return true
}

export async function removePartyRecord(professor: string, lecture_name: string, user_id: string): Promise<boolean> {
    const { data, error: queryError } = await client.from("raon_parties")
        .select("*")
        .eq('professor', professor)
        .eq('lecture_name', lecture_name)
        .order('created_at')

    if (!data) return false

    const targetUserAction = data.find(x => x.user_id === user_id)?.action

    if (targetUserAction === 'create') {
        if (data.length > 1) {
            const { error: updateError } = await client.from('raon_parties')
                .update({ action: 'create' })
                .eq('user_id', data.filter(x => x.user_id !== user_id)[0].user_id)
                .eq('professor', professor)
                .eq('lecture_name', lecture_name)

            if (updateError) {
                console.error(updateError)
                return false
            }
        }
    } else if (targetUserAction !== 'join') {
        return false
    }

    if (queryError) {
        console.error(queryError)
        return false
    }
    
    const { error: removeError } = await client.from('raon_parties')
        .delete()
        .eq('user_id', user_id)
        .eq('professor', professor)
        .eq('lecture_name', lecture_name)

    if (removeError) {
        console.error(removeError)
        return false
    }

    return true
}

export async function getUserMap(): Promise<Map<string, UserObject>> {
    const { data: membersData, error: membersError } = await client.from('raon_members')
        .select("*")

    if (membersError) {
        console.error(membersError)
        return new Map()
    }

    const { data: verificationData, error: verificationError } = await client.from('raon_verified')
        .select("*")

    if (verificationError) {
        console.error(verificationError)
        return new Map()
    }

    const userMap: Map<string, UserObject> = new Map()

    if (verificationData.length !== membersData.length) {
        //! TODO: Find a way to fix this
        console.error("Verification Table Length and Members Table Length Mismatch")
        return new Map()
    }

    for (let i = 0; i < membersData.length; i++) {
        const membersDataRow = membersData[i]
        const verificationDataRow = verificationData.find(vd => vd.user_id === membersDataRow.user_id)

        if (!verificationDataRow) {
            //! TODO: Find a way to fix this
            console.error('User Initialized Incorrectly')
            return new Map()
        }

        userMap.set(membersDataRow.user_id, { 
            user_id: membersDataRow.user_id,
            name: membersDataRow.name,
            verified: !verificationDataRow ? false : verificationDataRow.verified
        })
    }

    return userMap
}

export async function getAllRecords(user_map: Map<string, UserObject>): Promise<Map<string, PartyObject>> {
    const { data, error } = await client.from("raon_parties")
        .select("*")
        .order('created_at')

    if (error) {
        console.error(error)
        return new Map()
    }

    const partiesObject: Map<string, PartyObject> = new Map()

    if (data) {
        for (const row of data) {
            let userObject = user_map.get(row.user_id)

            if (!userObject?.name)
                continue

            if (row.action == 'create') {
                const targetObjectExists = partiesObject.has(`${row.professor}|${row.lecture_name}`)

                //! TODO 해결 방안 찾기
                if (targetObjectExists)
                    continue

                partiesObject.set(`${row.professor}|${row.lecture_name}`, {
                    leader: userObject.name,
                    leader_verified: userObject.verified,
                    leader_id: userObject.user_id,
                    mates: [],
                    mates_verified: [],
                    mates_ids: [],
                    professor: row.professor,
                    lecture_name: row.lecture_name,
                    time: row.time
                })
            } else {
                const targetObject = partiesObject.get(`${row.professor}|${row.lecture_name}`)

                //! TODO: 해결하기
                if (!targetObject)
                    continue

                if (targetObject.leader_id === userObject.user_id || targetObject.mates_ids.includes(userObject.user_id)) 
                    continue

                targetObject.mates.push(userObject.name)
                targetObject.mates_ids.push(userObject.user_id)
                targetObject.mates_verified.push(userObject.verified)

                partiesObject.set(`${row.professor}|${row.lecture_name}`, targetObject)
            }
        }
    }

    return partiesObject
}