import { useEffect, useRef, useState } from "react";
import { PrimaryButton, SecondaryButton } from "../components/Button";
import { TextInput } from "../components/Input";
import Navbar from "../components/Navbar";

import styles from "./CreatePage.module.css";
import { createClient, type Session } from "@supabase/supabase-js";
import axios from "axios";
import { addPartyRecord, getAllRecords, getUserMap } from "../util/database";

const supabaseUrl = "https://irzabsmohimbxzyofkeb.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyemFic21vaGltYnh6eW9ma2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDM3ODYsImV4cCI6MjA5NjUxOTc4Nn0.Ydl-F-N_Wh_5qucrwLWB3uwol1p1Eiq33bjQtMTa_NU";
const client = createClient(supabaseUrl, supabaseKey);

export default function CreatePage() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [queryResults, setQueryResults] = useState<
    { professor: string; lecture: string; ratio: number, time: string }[]
  >([]);
  const ref = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    client.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        alert("로그인 후 이용해 주세요.");
        window.location.href = "/";
        return;
      }

      setSession(session);
    });
  }, [client]);

  function query() {
    setLoading(true)
    axios
      .post(
        "/.netlify/functions/get_sugang_data",
        JSON.stringify({ query: ref.current!!.value }),
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      )
      .then((data) => data.data)
      .then((data) => {
        setQueryResults(data.data);
        setLoading(false)
      });
  }

  async function addLecture(lecture: string, professor: string, time: string) {
    const usersMap = await getUserMap()
    const partyObject = await getAllRecords(usersMap)

    if (partyObject.has(`${professor}|${lecture}`)) {
      alert('이미 존재하는 파티입니다.')
    } else {
      const res = await addPartyRecord(professor, lecture, session?.user.id!!, time, 'create')
      if (res) {
        alert('파티 생성에 성공하였습니다!')
      } else {
        alert('오류가 발생하였습니다.')
      }
    }
  }

  return (
    <>
      <Navbar />
      <h2 className={styles.pageTitle}>파티 만들기</h2>
      <div className={styles.searchBarWrap}>
          <label htmlFor="text-input">강의 검색: </label>
        <div className={styles.searchBar}>
          <TextInput
            ref={ref}
            id="text-input"
            className={styles.searchBarInput}
            onKeyUp={(e) => { e.key === 'Enter' && query() }}
            placeholder="ex) 주탐세 최준원"
          />
          <PrimaryButton onClick={query}>검색</PrimaryButton>
        </div>
      </div>
      <div className={styles.createPageWrap}>
        {isLoading ? <div style={{ textAlign: 'center' }}>'Loading...'</div> : queryResults.map(({ professor, lecture, time }, index) => {
          return (
            <div className={styles.podCard} key={index}>
              <div className={styles.podInfo}>
                <h2 className={styles.podTitle}>{lecture}</h2>
                <div className={styles.podDetails}>
                  <div className={styles.podInstructor}>{professor} 교수</div>
                  <div className={styles.time}>{Array.from(new Set(time.split("/"))).join(' ')}</div>
                </div>
                <SecondaryButton onClick={() => addLecture(lecture, professor, time)}>
                  만들기
                </SecondaryButton>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
