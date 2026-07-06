import { UnauthorizedException } from "@nestjs/common";
import type { TestingModule } from "@nestjs/testing";
import { Test } from "@nestjs/testing";
import { RefreshTokensUsecase } from "src/modules/auth/application/usecases/refresh-tokens.usecase";
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract";
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract";
import type { User } from "src/modules/user/domain/entities/user.entity";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";

import type { Payload } from "../../types/payload.type";
import type { RefreshTokensInput } from "../types/refresh-tokens.types";

describe("RefreshTokensUsecase", () => {
  let refreshTokenUsecase: RefreshTokensUsecase;
  let tokenGenerator: TokenGenerator;
  let tokenVerificator: TokenVerificator;
  let userRepository: UserRepository;

  const mockInput: RefreshTokensInput = {
    refreshToken: "refresh_token_1",
  };

  const mockPayload: Payload = {
    sub: "usuario-1",
    exp: 100,
    iat: 100,
    jti: "id-1",
  };

  const mockUser: User = {
    id: mockPayload.sub,
    name: "alison",
    email: "teste@teste.com",
    passwordHash: "12345678aA@",
    hasCompletedOnboarding: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockedAccessTokenResult = "access_token_novo";
  const mockedRefreshTokenResult = "refresh_token_novo";

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokensUsecase,
        {
          provide: TokenGenerator,
          useValue: {
            generateAccessToken: jest.fn(),
            generateRefreshToken: jest.fn(),
          },
        },
        {
          provide: TokenVerificator,
          useValue: {
            verify: jest.fn(),
          },
        },
        {
          provide: UserRepository,
          useValue: {
            findOneById: jest.fn(),
          },
        },
      ],
    }).compile();

    refreshTokenUsecase = module.get(RefreshTokensUsecase);
    tokenGenerator = module.get(TokenGenerator);
    tokenVerificator = module.get(TokenVerificator);
    userRepository = module.get(UserRepository);
  });

  it("Deve inicializar corretamente", () => {
    expect(refreshTokenUsecase).toBeDefined();
    expect(tokenGenerator).toBeDefined();
    expect(tokenVerificator).toBeDefined();
    expect(userRepository).toBeDefined();
  });

  it("Deve lançar erro para usuário não existente", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue(mockPayload);
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(null);

    await expect(refreshTokenUsecase.execute(mockInput)).rejects.toThrow(
      new UnauthorizedException({
        message: "Usuário não existente",
        code: "NONEXISTENT_USER",
      })
    );

    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockInput.refreshToken);
    expect(userRepository.findOneById).toHaveBeenCalledWith(mockPayload.sub);
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled();
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled();
  });

  it("Deve gerar os tokens corretamente", async () => {
    jest.spyOn(tokenVerificator, "verify").mockResolvedValue(mockPayload);
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(mockUser);
    jest.spyOn(tokenGenerator, "generateAccessToken").mockResolvedValue(mockedAccessTokenResult);
    jest.spyOn(tokenGenerator, "generateRefreshToken").mockResolvedValue(mockedRefreshTokenResult);

    const result = await refreshTokenUsecase.execute(mockInput);

    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockInput.refreshToken);
    expect(userRepository.findOneById).toHaveBeenCalledWith(mockPayload.sub);
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockPayload.sub);
    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockPayload.sub);
    expect(result).toEqual({
      accessToken: mockedAccessTokenResult,
      refreshToken: mockedRefreshTokenResult,
    });
  });
});
