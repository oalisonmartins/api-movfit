import { BadRequestException } from "@nestjs/common";
import type { TestingModule } from "@nestjs/testing";
import { Test } from "@nestjs/testing";
import { SigninUsecase } from "src/modules/auth/application/usecases/signin.usecase";
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract";
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract";
import type { User } from "src/modules/user/domain/entities/user.entity";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";

import type { SigninInput } from "../types/signin.types";

describe("SigninUsecase", () => {
  let signinUsecase: SigninUsecase;
  let userRepository: UserRepository;
  let passwordHasher: PasswordHasher;
  let tokenGenerator: TokenGenerator;

  const mockInput: SigninInput = {
    email: "teste@teste.com",
    password: "12345678aA@",
    passwordConfirmation: "12345678aA@",
  };

  const mockedUser: User = {
    id: "user-1",
    name: "user",
    email: mockInput.email,
    hasCompletedOnboarding: true,
    passwordHash: "hash_da_senha",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockedAccessToken = "access_token";
  const mockedRefreshToken = "refresh_token";

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SigninUsecase,
        {
          provide: UserRepository,
          useValue: {
            findOneByEmail: jest.fn(),
          },
        },
        {
          provide: PasswordHasher,
          useValue: {
            compare: jest.fn(),
          },
        },
        {
          provide: TokenGenerator,
          useValue: {
            generateAccessToken: jest.fn(),
            generateRefreshToken: jest.fn(),
          },
        },
      ],
    }).compile();

    signinUsecase = module.get(SigninUsecase);
    userRepository = module.get(UserRepository);
    passwordHasher = module.get(PasswordHasher);
    tokenGenerator = module.get(TokenGenerator);
  });

  it("Deve inicializar corretamtente", () => {
    expect(userRepository).toBeDefined();
    expect(passwordHasher).toBeDefined();
    expect(tokenGenerator).toBeDefined();
    expect(signinUsecase).toBeDefined();
  });

  it("Deve lançar erro se usuário não for encontrado/credenciais inválidas", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(null);

    await expect(signinUsecase.execute(mockInput)).rejects.toThrow(
      new BadRequestException({
        message: "E-mail ou senha inválidos.",
        code: "INVALID_EMAIL_OR_PASSWORD",
      })
    );

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email);
    expect(passwordHasher.compare).not.toHaveBeenCalled();
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled();
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled();
  });

  it("Deve lançar erro se a senha passada for inválida", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockedUser);
    jest.spyOn(passwordHasher, "compare").mockResolvedValue(false);

    await expect(signinUsecase.execute(mockInput)).rejects.toThrow(
      new BadRequestException({
        message: "E-mail ou senha inválidos.",
        code: "INVALID_EMAIL_OR_PASSWORD",
      })
    );

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email);
    expect(passwordHasher.compare).toHaveBeenCalledWith(mockInput.password, mockedUser.passwordHash);
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled();
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled();
  });

  it("Deve fazer login corretamente", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockedUser);
    jest.spyOn(passwordHasher, "compare").mockResolvedValue(true);
    jest.spyOn(tokenGenerator, "generateAccessToken").mockResolvedValue(mockedAccessToken);
    jest.spyOn(tokenGenerator, "generateRefreshToken").mockResolvedValue(mockedRefreshToken);

    const result = await signinUsecase.execute(mockInput);

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email);
    expect(passwordHasher.compare).toHaveBeenCalledWith(mockInput.password, mockedUser.passwordHash);
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockedUser.id);
    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockedUser.id);
    expect(result).toEqual({
      accessToken: mockedAccessToken,
      refreshToken: mockedRefreshToken,
    });
  });
});
