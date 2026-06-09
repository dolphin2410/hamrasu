import { createClient, type Session } from "@supabase/supabase-js";
import { SecondaryButton } from "../components/Button";
import Navbar from "../components/Navbar";

import styles from "./JoinPage.module.css";
import { useEffect, useState } from "react";
import { addPartyRecord, getAllRecords, getUserMap, PartyObject } from "../util/database";

const supabaseUrl = "https://irzabsmohimbxzyofkeb.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyemFic21vaGltYnh6eW9ma2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDM3ODYsImV4cCI6MjA5NjUxOTc4Nn0.Ydl-F-N_Wh_5qucrwLWB3uwol1p1Eiq33bjQtMTa_NU";
const client = createClient(supabaseUrl, supabaseKey);

export default function JoinPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);

  const [lectures, setLectures] = useState<Map<string, PartyObject>>(new Map());

  useEffect(() => {
    client.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        if (loginRequired) {
          alert("로그인 후 이용해 주세요.");
          window.location.href = "/";
          return;
        }
      } else {
        setSession(session);
      }

      const userMap = await getUserMap()
      const partiesMap = await getAllRecords(userMap)

      setLectures(partiesMap)
    });
  }, [client, loginRequired]);

  async function joinParty(lecture: string, professor: string) {

    if (!session && !loginRequired) {
      setLoginRequired(true)
      return;
    }

    const targetEntry = lectures.get(`${professor}|${lecture}`)
    if (targetEntry?.leader_id === session?.user.id || targetEntry?.mates_ids.includes(session?.user.id!!)) {
      alert('이미 참가한 파티입니다.')
      return
    }

    const result = await addPartyRecord(professor, lecture, session?.user.id!!, '', 'join')

    if (result) {
      alert('파티에 참가하였습니다!')
    } else {
      alert('오류가 발생하였습니다.')
    }
  }

  return (
    <>
      <Navbar />
      <h2 className={styles.pageTitle}>파티 가입하기</h2>
      <div className={styles.joinPageWrap}>
        {Array.from(lectures.values()).map((lecture, index) => (
          <div className={styles.podCard} key={index}>
            <div className={styles.podInfo}>
              <h2 className={styles.podTitle}>{lecture.lecture_name}</h2>
              <div className={styles.podDetails}>
                <div className={styles.podInstructor}>
                  {lecture.professor} 교수
                </div>
                  <div className={styles.time}>{Array.from(new Set(lecture.time.split("/"))).join(' ')}</div>
              </div>
                <div>
                  {[lecture.leader, ...(lecture.mates || [])].map(
                    (name, idx) => {
                      const isVerified =
                        idx === 0
                          ? lecture.leader_verified
                          : lecture.mates_verified[idx - 1];

                      return (
                        <span key={idx} data-verified={isVerified} data-tooltip={!isVerified ? '아직 승인 되지 않은 사용자 입니다.' : ''}>
                          {name},&nbsp;
                        </span>
                      );
                    },
                  )}
                </div>
              <SecondaryButton onClick={() => joinParty(lecture.lecture_name, lecture.professor)}>
                가입하기
              </SecondaryButton>
            </div>
          </div>
        ))}
      </div>
      <span className={styles.createPod}>
        원하는 파티가 없나요?&nbsp;
        <a href="/create" className={styles.createPodLink}>
          직접 만들기
        </a>
      </span>
    </>
  );
}
