import { ConflictException } from "@nestjs/common";
import type { TestingModule } from "@nestjs/testing";
import { Test } from "@nestjs/testing";
import { SignupUsecase } from "src/modules/auth/application/usecases/signup.usecase";
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract";
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract";
import type { User } from "src/modules/user/domain/entities/user.entity";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";

import type { SignupInput } from "../types/signup.types";

describe("SignupUsecase", () => {
  let signupUsecase: SignupUsecase;
  let userRepository: UserRepository;
  let passwordHasher: PasswordHasher;
  let tokenGenerator: TokenGenerator;

  const mockInput: SignupInput = {
    name: "Alison",
    email: "alison@teste.com",
    password: "12345678aA@",
  };

  const mockUser: User = {
    id: "user-1",
    name: mockInput.name,
    email: mockInput.email,
    hasCompletedOnboarding: true,
    passwordHash: mockInput.password,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPasswordHash = "hash_da_senha";
  const mockAccessToken = "access_token";
  const mockRefreshToken = "refresh_token";

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignupUsecase,
        {
          provide: UserRepository,
          useValue: {
            create: jest.fn(),
            findOneByEmail: jest.fn(),
          },
        },
        {
          provide: PasswordHasher,
          useValue: {
            hash: jest.fn(),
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

    signupUsecase = module.get(SignupUsecase);
    userRepository = module.get(UserRepository);
    passwordHasher = module.get(PasswordHasher);
    tokenGenerator = module.get(TokenGenerator);
  });

  it("Deve lançar uma exceção caso o e-mail recebido já estiver em uso.", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockUser);

    await expect(signupUsecase.execute(mockInput)).rejects.toThrow(
      new ConflictException({
        message: "Este e-mail já está em uso.",
        code: "EMAIL_ALREADY_IN_USE",
      })
    );

    expect(passwordHasher.hash).toHaveBeenCalledWith(mockInput.password);
    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email);
  });

  it("Deve criar o usuário corretamente", async () => {
    jest.spyOn(passwordHasher, "hash").mockResolvedValue(mockPasswordHash);
    jest.spyOn(userRepository, "create").mockResolvedValue(mockUser);
    jest.spyOn(tokenGenerator, "generateAccessToken").mockResolvedValue(mockAccessToken);
    jest.spyOn(tokenGenerator, "generateRefreshToken").mockResolvedValue(mockRefreshToken);

    const result = await signupUsecase.execute(mockInput);

    expect(passwordHasher.hash).toHaveBeenCalledWith(mockInput.password);

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email);

    expect(userRepository.create).toHaveBeenCalledWith({
      ...mockInput,
      password: mockPasswordHash,
    });

    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockUser.id);

    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockUser.id);

    expect(result).toEqual({
      accessToken: mockAccessToken,
      refreshToken: mockRefreshToken,
    });
  });
});
