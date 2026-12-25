import { beforeEach, describe, expect, it } from "vitest";
import type { Backend, CreateUserInput } from "../types";
import { createMockBackend } from "./index";

const NEW_STUDENT: CreateUserInput = {
  role: "student",
  name: "강민서",
  email: "minseo@student.kr",
  grade: "고2",
  classId: "mock-class-2",
  phone: null,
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

/**
 * 비밀번호를 틀려 본다. 실패 오류를 돌려준다.
 * @param {Backend} backend - mock 백엔드
 * @param {string} email - 이메일
 * @returns {Promise<import("../types").BackendError>}
 */
function failSignIn(backend: Backend, email: string) {
  return backend.auth
    .signInWithPassword({ email, password: "wrong-pass" })
    .catch((error) => error);
}

describe("mock 사용자 관리: 계정 직접 추가·첫 로그인 비밀번호 변경", () => {
  let backend: Backend;
  beforeEach(() => {
    backend = createMockBackend();
  });

  it("선생님(관리자)이 학생 계정을 만들면 임시 비밀번호로 로그인하고, 바꾸기 전엔 변경 필요 상태다", async () => {
    await signIn(backend, "teacher@demo.com");
    const { tempPassword } = await backend.users.create(NEW_STUDENT);
    expect(tempPassword).toHaveLength(12);
    const roster = await backend.academy.listStudents();
    expect(roster[0]).toMatchObject({
      name: "강민서",
      className: "고2 과학",
      email: "minseo@student.kr",
      status: "active",
    });
    await backend.auth.signOut();

    const first = await signIn(backend, "minseo@student.kr", tempPassword);
    expect(first).toMatchObject({ mustChangePassword: true, status: "active" });
    await backend.auth.changePassword({
      currentPassword: tempPassword,
      newPassword: "mine1234",
    });
    expect((await backend.profile.fetchById(first.id)).mustChangePassword).toBe(
      false,
    );
  });

  it("학생은 학년·클래스가 필요하고, 이미 가입한 이메일은 막는다", async () => {
    await signIn(backend, "teacher@demo.com");
    await expect(
      backend.users.create({ ...NEW_STUDENT, classId: null }),
    ).rejects.toMatchObject({ code: "invalid_value" });
    await expect(
      backend.users.create({ ...NEW_STUDENT, email: "student@demo.com" }),
    ).rejects.toMatchObject({ code: "conflict" });
  });

  it("선생님 계정은 관리자만 만들고, 일반 선생님은 학생만 만든다", async () => {
    await signIn(backend, "teacher@demo.com");
    const { tempPassword } = await backend.users.create({
      role: "teacher",
      name: "이선생",
      email: "lee@teacher.kr",
      grade: "",
      classId: null,
      phone: "010-3333-4444",
    });
    expect((await backend.users.listTeachers()).map((t) => t.name)).toEqual([
      "이선생",
      "전선생",
    ]);
    await backend.auth.signOut();

    await signIn(backend, "lee@teacher.kr", tempPassword);
    await expect(
      backend.users.create({
        ...NEW_STUDENT,
        role: "teacher",
        email: "x@teacher.kr",
        grade: "",
        classId: null,
      }),
    ).rejects.toMatchObject({ code: "forbidden" });
    await expect(backend.users.create(NEW_STUDENT)).resolves.toHaveProperty(
      "tempPassword",
    );
    expect(await backend.users.listTeachers()).toEqual([]);
  });

  it("학생은 계정을 만들 수 없다", async () => {
    await signIn(backend, "student@demo.com");
    await expect(backend.users.create(NEW_STUDENT)).rejects.toMatchObject({
      code: "forbidden",
    });
  });
});

describe("mock 로그인 잠금", () => {
  let backend: Backend;
  beforeEach(() => {
    backend = createMockBackend();
  });

  it("비밀번호를 틀릴 때마다 남은 횟수를 알리고, 5회째 잠근다", async () => {
    const left = [];
    for (let i = 0; i < 4; i++) {
      const error = await failSignIn(backend, "student@demo.com");
      expect(error.code).toBe("invalid_credentials");
      left.push(error.remainingAttempts);
    }
    expect(left).toEqual([4, 3, 2, 1]);
    expect((await failSignIn(backend, "student@demo.com")).code).toBe(
      "account_locked",
    );
    // 맞는 비밀번호여도 잠긴 계정은 로그인할 수 없다.
    await expect(signIn(backend, "student@demo.com")).rejects.toMatchObject({
      code: "account_locked",
    });
  });

  it("로그인에 성공하면 실패 횟수가 초기화된다", async () => {
    for (let i = 0; i < 4; i++) await failSignIn(backend, "student@demo.com");
    await signIn(backend, "student@demo.com");
    await backend.auth.signOut();
    expect(
      (await failSignIn(backend, "student@demo.com")).remainingAttempts,
    ).toBe(4);
  });

  it("관리자는 잠그지 않고, 없는 계정은 남은 횟수를 알리지 않는다", async () => {
    for (let i = 0; i < 6; i++) {
      const error = await failSignIn(backend, "teacher@demo.com");
      expect(error.code).toBe("invalid_credentials");
      expect(error.remainingAttempts).toBeNull();
    }
    expect((await signIn(backend, "teacher@demo.com")).status).toBe("active");
    await backend.auth.signOut();
    expect(
      (await failSignIn(backend, "nobody@demo.com")).remainingAttempts,
    ).toBeNull();
  });

  it("선생님이 잠긴 학생 계정을 풀면 다시 로그인된다", async () => {
    for (let i = 0; i < 5; i++) await failSignIn(backend, "student@demo.com");
    await signIn(backend, "teacher@demo.com");
    const locked = (await backend.academy.listStudents()).find(
      (item) => item.email === "student@demo.com",
    )!;
    expect(locked.status).toBe("locked");
    await backend.users.unlock(locked.profileId!);
    await backend.auth.signOut();
    expect((await signIn(backend, "student@demo.com")).status).toBe("active");
  });
});

describe("mock 비밀번호 찾기 (임시 비밀번호 재발급)", () => {
  let backend: Backend;
  beforeEach(() => {
    backend = createMockBackend();
  });

  it("잠긴 학생을 재설정하면 잠금이 풀리고, 새 임시 비밀번호로만 로그인되며 변경이 필요하다", async () => {
    for (let i = 0; i < 5; i++) await failSignIn(backend, "student@demo.com");
    await signIn(backend, "teacher@demo.com");
    const { tempPassword } = await backend.users.resetPassword("mock-student");
    expect(tempPassword).toHaveLength(12);
    await backend.auth.signOut();

    await expect(signIn(backend, "student@demo.com")).rejects.toMatchObject({
      code: "invalid_credentials",
    });
    const profile = await signIn(backend, "student@demo.com", tempPassword);
    expect(profile).toMatchObject({
      status: "active",
      mustChangePassword: true,
    });
  });

  it("본인·학생 요청·다른 학원 계정은 막는다", async () => {
    await signIn(backend, "teacher@demo.com");
    await expect(
      backend.users.resetPassword("mock-teacher"),
    ).rejects.toMatchObject({ code: "forbidden" });
    await expect(backend.users.resetPassword("nobody")).rejects.toMatchObject({
      code: "not_found",
    });
    await backend.auth.signOut();

    await signIn(backend, "student@demo.com");
    await expect(
      backend.users.resetPassword("mock-teacher"),
    ).rejects.toMatchObject({ code: "forbidden" });
  });
});
