import type { TestingModule } from "@nestjs/testing";
import { Test } from "@nestjs/testing";
import { SignoutUsecase } from "src/modules/auth/application/usecases/signout.usecase";
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract";
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract";

import type { SignoutInput } from "../types/signout.types";

describe("SignoutUsecase", () => {
  let signoutUsecase: SignoutUsecase;
  let tokenBlacklist: TokenBlacklist;
  let tokenVerificator: TokenVerificator;

  const mockedInput: SignoutInput = {
    accessToken: "access_token",
    refreshToken: "refresh_token",
  };

  const frozenDate = new Date("2026-01-01T00:00:00Z");

  beforeEach(async () => {
    jest.useFakeTimers();
    jest.setSystemTime(frozenDate);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignoutUsecase,
        {
          provide: TokenBlacklist,
          useValue: {
            add: jest.fn(),
          },
        },
        {
          provide: TokenVerificator,
          useValue: {
            verify: jest.fn(),
          },
        },
      ],
    }).compile();

    signoutUsecase = module.get(SignoutUsecase);
    tokenBlacklist = module.get(TokenBlacklist);
    tokenVerificator = module.get(TokenVerificator);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("Deve inicializar corretamente", () => {
    expect(signoutUsecase).toBeDefined();
    expect(tokenBlacklist).toBeDefined();
    expect(tokenVerificator).toBeDefined();
  });

  it("Deve revogar os tokens corretamente", async () => {
    const now = Math.floor(Date.now() / 1000);

    const mockAccessTokenPayload = {
      exp: now + 300,
      iat: now,
      jti: "1000",
      sub: "user-1",
    };

    const mockRefreshTokenPayload = {
      exp: now + 600,
      iat: now,
      jti: "1500",
      sub: "user-1",
    };

    jest
      .spyOn(tokenVerificator, "verify")
      .mockImplementation((token) =>
        Promise.resolve(token === mockedInput.accessToken ? mockAccessTokenPayload : mockRefreshTokenPayload)
      );

    await signoutUsecase.execute(mockedInput);

    expect(tokenVerificator.verify).toHaveBeenCalledTimes(2);
    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockedInput.accessToken);
    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockedInput.refreshToken);

    expect(tokenBlacklist.add).toHaveBeenCalledTimes(2);
    expect(tokenBlacklist.add).toHaveBeenCalledWith(mockAccessTokenPayload.jti, 300);
    expect(tokenBlacklist.add).toHaveBeenCalledWith(mockRefreshTokenPayload.jti, 600);
  });
});
