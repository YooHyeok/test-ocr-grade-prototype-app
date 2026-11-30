import { beforeEach, describe, expect, it } from "vitest";
import type { Backend, SignUpInput } from "../types";
import { createMockBackend } from "./index";

const SIGN_UP: SignUpInput = {
  type: "student",
  joinCode: " raon ",
  name: "홍길동",
  grade: "고1",
  email: "Gildong@Student.kr",
  password: "abcd1234",
  phone: "010-5555-6666",
};

/**
 * 계정으로 로그인하고 프로필을 돌려준다.
 * @param {Backend} backend - mock 백엔드
 * @param {string} email - 이메일
 * @param {string} [password] - 비밀번호
 * @returns {Promise<import("../types").Profile>}
 */
async function signIn(backend: Backend, email: string, password = "demo1234") {
  const session = await backend.auth.signInWithPassword({ email, password });
  return backend.profile.fetchById(session.user.id);
}

describe("mock 계정: 회원가입·가입 승인·알림 설정", () => {
  let backend: Backend;
  beforeEach(() => {
    // 테스트 환경(node)에는 브라우저 저장소가 없어 매번 처음 상태로 시작한다.
    backend = createMockBackend();
  });

  it("학원 코드 확인은 대소문자·공백을 무시하고, 없으면 null", async () => {
    expect(await backend.academy.findByCode(" raon ")).toBe("라온 과학학원");
    expect(await backend.academy.findByCode("NOPE")).toBeNull();
  });

  it("가입 신청하면 로그인 상태가 아니고, 로그인하면 승인 대기 상태다", async () => {
    await backend.auth.signUp(SIGN_UP);
    const profile = await signIn(backend, "gildong@student.kr", "abcd1234");
    expect(profile).toMatchObject({
      status: "pending",
      academyId: null,
      role: "student",
      phone: "010-5555-6666",
      requestedAcademyName: "라온 과학학원",
    });
    expect(await backend.academy.listClasses()).toEqual([]);
  });

  it("틀린 학원 코드·이미 가입한 이메일은 막는다", async () => {
    await expect(
      backend.auth.signUp({ ...SIGN_UP, joinCode: "WRONG" }),
    ).rejects.toMatchObject({ code: "invalid_join_code" });
    await expect(
      backend.auth.signUp({ ...SIGN_UP, email: "student@demo.com" }),
    ).rejects.toMatchObject({ code: "conflict" });
  });

  it("선생님은 학생 신청만 보고, 클래스를 배정해 승인하면 학생 명부에 추가된다", async () => {
    await backend.auth.signUp(SIGN_UP);
    await signIn(backend, "teacher@demo.com");
    const pending = await backend.signups.listPending("student");
    const mine = pending.find((item) => item.email === "gildong@student.kr")!;
    expect(pending.map((item) => item.name)).toContain("홍길동");
    expect(mine.phone).toBe("010-5555-6666");

    await expect(backend.signups.approve(mine.id, null)).rejects.toMatchObject({
      code: "invalid_value",
    });
    const classes = await backend.academy.listClasses();
    const go1 = classes.find((item) => item.grade === "고1")!;
    await backend.signups.approve(mine.id, go1.id);
    await expect(
      backend.signups.approve(mine.id, go1.id),
    ).rejects.toMatchObject({ code: "conflict" });

    const roster = await backend.academy.listStudents();
    expect(roster[0]).toMatchObject({ name: "홍길동", className: go1.name });
    expect(
      (await backend.signups.listPending("student")).some(
        (item) => item.id === mine.id,
      ),
    ).toBe(false);

    await backend.auth.signOut();
    const approved = await signIn(backend, "gildong@student.kr", "abcd1234");
    expect(approved).toMatchObject({
      status: "active",
      academyName: "라온 과학학원",
      className: go1.name,
    });
  });

  it("거절하면 사유와 함께 거절 상태가 된다 (사유 필수)", async () => {
    await signIn(backend, "teacher@demo.com");
    const [first] = await backend.signups.listPending("student");
    await expect(backend.signups.reject(first.id, "  ")).rejects.toMatchObject({
      code: "invalid_value",
    });
    await backend.signups.reject(first.id, " 등록 명단에 없습니다 ");
    await backend.auth.signOut();
    const rejected = await signIn(backend, first.email);
    expect(rejected).toMatchObject({
      status: "rejected",
      rejectReason: "등록 명단에 없습니다",
    });
  });

  it("학생은 승인할 수 없고, 선생님 신청은 관리자만 처리한다", async () => {
    await signIn(backend, "student@demo.com");
    expect(await backend.signups.listPending("student")).toEqual([]);
    await expect(
      backend.signups.approve("signup-mock-pending-1", "mock-class-3"),
    ).rejects.toMatchObject({ code: "forbidden" });
    await backend.auth.signOut();

    await signIn(backend, "teacher@demo.com");
    const [teacherRequest] = await backend.signups.listPending("teacher");
    expect(teacherRequest.name).toBe("박선생");
    await backend.signups.approve(teacherRequest.id, null);
    await backend.auth.signOut();
    expect(await signIn(backend, "park@teacher.kr")).toMatchObject({
      status: "active",
      role: "teacher",
    });
  });

  it("비밀번호 변경은 현재 비밀번호를 확인한다", async () => {
    await signIn(backend, "student@demo.com");
    await expect(
      backend.auth.changePassword({
        currentPassword: "wrong",
        newPassword: "next1234",
      }),
    ).rejects.toMatchObject({ code: "invalid_credentials" });
    await backend.auth.changePassword({
      currentPassword: "demo1234",
      newPassword: "next1234",
    });
    await backend.auth.signOut();
    await expect(signIn(backend, "student@demo.com")).rejects.toMatchObject({
      code: "invalid_credentials",
    });
    expect((await signIn(backend, "student@demo.com", "next1234")).status).toBe(
      "active",
    );
  });

  it("알림 설정은 저장 전엔 null, 저장하면 본인 것만 돌려준다", async () => {
    await signIn(backend, "student@demo.com");
    expect(await backend.notifications.getPrefs()).toBeNull();
    const prefs = {
      methods: ["email", "kakao"] as ("email" | "kakao")[],
      email: "me@student.kr",
      pushAllowed: false,
      sms: { useVerified: true, phone: "" },
      kakao: { useVerified: false, phone: "010-7777-8888" },
    };
    await backend.notifications.savePrefs(prefs);
    expect(await backend.notifications.getPrefs()).toEqual(prefs);
    await backend.auth.signOut();
    await signIn(backend, "teacher@demo.com");
    expect(await backend.notifications.getPrefs()).toBeNull();
  });
});
