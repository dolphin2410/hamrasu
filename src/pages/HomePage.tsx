import { createClient, type Session } from "@supabase/supabase-js";
import { PrimaryButton, SecondaryButton } from "../components/Button";
import Navbar from "../components/Navbar";

import styles from "./HomePage.module.css";
import { useEffect, useState } from "react";
import { getAllRecords, getUserMap, PartyObject } from "../util/database";

const supabaseUrl = "https://irzabsmohimbxzyofkeb.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyemFic21vaGltYnh6eW9ma2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDM3ODYsImV4cCI6MjA5NjUxOTc4Nn0.Ydl-F-N_Wh_5qucrwLWB3uwol1p1Eiq33bjQtMTa_NU";
const client = createClient(supabaseUrl, supabaseKey);

function LoginView() {
  const [session, setSession] = useState<Session | null>(null);
  const [username, setUsername] = useState("내");
  const [lectures, setLectures] = useState<Map<string, PartyObject>>(new Map());
  const [myLectures, setMyLectures] = useState<Map<string, PartyObject>>(
    new Map(),
  );

  useEffect(() => {
    client.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        alert("로그인 후 이용해 주세요.");
        window.location.href = "/";
        return;
      }

      setSession(session);

      const usersMap = await getUserMap();
      const partiesMap = await getAllRecords(usersMap);

      setLectures(partiesMap);
      setUsername(usersMap.get(session.user.id)!!.name + "의");
    });
  }, [client]);

  useEffect(() => {
    const myLecturesMap = new Map();

    lectures.forEach((v, k) => {
      if (
        v.leader_id === session?.user.id ||
        v.mates_ids.includes(session?.user.id!!)
      ) {
        myLecturesMap.set(k, v);
      }
    });

    setMyLectures(myLecturesMap);
  }, [lectures]);

  if (myLectures.size === 0) {
    return <NoLoginView />;
  }

  return (
    <>
      <h2 className={styles.pageTitle}>{username} 파티</h2>
      <div className={styles.homepageLoginWrap}>
        {Array.from(myLectures.values()).map((lecture, index) => {
          return (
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
              </div>
            </div>
          );
        })}
      </div>
      <NoLoginView />
    </>
  );
}

function NoLoginView() {
  return (
    <div className={styles.boxWindowWrap}>
      <div className={styles.boxWindow}>
        <div>가을학기, 수업을 함께할 사람을 찾습니다.</div>
        <div className={styles.buttonGroup}>
          <PrimaryButton onClick={() => (window.location.href = "/join")}>
            파티 참가하기
          </PrimaryButton>
          <SecondaryButton onClick={() => (window.location.href = "/create")}>
            파티 만들기
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    client.auth
      .getSession()
      .then((s) => s.data.session?.user && setLoggedIn(true));
  }, [client]);

  return (
    <>
      <Navbar />
      {loggedIn ? <LoginView /> : <NoLoginView />}
    </>
  );
}
