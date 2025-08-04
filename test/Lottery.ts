import {expect} from "chai";
import hre from "hardhat";
import {Account, Address, getAddress, parseEther, parseGwei, PublicClient} from "viem";

describe("Lock", function () {
    let manager: Address, player1: Address, player2: Address;
    let lotteryAddress: Address;
    let publicClient: PublicClient
    let managerClient: any, player1Client: any, player2Client: any;

    before(async () => {
        publicClient = await hre.viem.getPublicClient();
        const accounts = await hre.viem.getWalletClients();

        managerClient = accounts[0];
        player1Client = accounts[1];
        player2Client = accounts[2];

        manager = managerClient.account.address;
        player1 = player1Client.account.address;
        player2 = player2Client.account.address;

        const Lottery = await hre.viem.deployContract("Lottery");
        lotteryAddress = Lottery.address;

    });

    it("should set manager correctly", async () => {
        const managerOnChain = await publicClient.readContract({
            address: lotteryAddress,
            abi: (await hre.artifacts.readArtifact("Lottery")).abi,
            functionName: "manager",
            args: [],
        });
        expect(getAddress(managerOnChain)).to.equal(getAddress(manager));
    });

    it("enter the game p1", async () => {
        const lotteryAbi = (await hre.artifacts.readArtifact("Lottery")).abi;

        await player1Client.writeContract({
            address: lotteryAddress,
            abi: lotteryAbi,
            functionName: "enterTheGame",
            value: parseEther("0.001"),
        });

        const players = await publicClient.readContract({
            address: lotteryAddress,
            abi: lotteryAbi,
            functionName: "getAllPlayers",
            args: [],
        });

        expect(players.length).to.equal(1);
        expect(getAddress(players[0])).to.equal(getAddress(player1));
    });

    it("enter the game p2 AFTER p1", async () => {
        const lotteryAbi = (await hre.artifacts.readArtifact("Lottery")).abi;

        await player2Client.writeContract({
            address: lotteryAddress,
            abi: lotteryAbi,
            functionName: "enterTheGame",
            value: parseEther("0.001"),
        });

        const players = await publicClient.readContract({
            address: lotteryAddress,
            abi: lotteryAbi,
            functionName: "getAllPlayers",
            args: [],
        });

        expect(players.length).to.equal(2);
        expect(getAddress(players[1])).to.equal(getAddress(player2));
    });

    it("play game", async () => {
        const lotteryAbi = (await hre.artifacts.readArtifact("Lottery")).abi;

        const balanceBefore = await publicClient.getBalance({address: manager});

        await managerClient.writeContract({
            address: lotteryAddress,
            abi: lotteryAbi,
            functionName: "pickWinner",
        });

        const balanceAfter = await publicClient.getBalance({address: manager});

        const players = await publicClient.readContract({
            address: lotteryAddress,
            abi: lotteryAbi,
            functionName: "getAllPlayers",
            args: [],
        });

        const pb1 = await publicClient.getBalance({address: player1})
        const pb2 = await publicClient.getBalance({address: player2})

        expect(pb1 > parseEther("100") || pb2 > parseEther("100")).to.be.true;
        expect(balanceAfter > balanceBefore).to.be.true;
        expect(players).to.be.empty;
        expect(await publicClient.getBalance({address: lotteryAddress})).to.be.equal(0n);
    });

    it("enter the game p1 twice (ERROR)", async () => {
        const lotteryAbi = (await hre.artifacts.readArtifact("Lottery")).abi;

        await player1Client.writeContract({
            address: lotteryAddress,
            abi: lotteryAbi,
            functionName: "enterTheGame",
            value: parseEther("0.001"),
        });

        // Другий вхід повинен провалитись
        let errorThrown = false;
        try {
            await player1Client.writeContract({
                address: lotteryAddress,
                abi: lotteryAbi,
                functionName: "enterTheGame",
                value: parseEther("0.001"),
            });
        } catch (error: any) {
            errorThrown = true;
            expect(error.message).to.include("You are already in the game");
        }

        expect(errorThrown).to.be.true;
    });

    it("enter the game p1 less ether (ERROR)", async () => {
        const lotteryAbi = (await hre.artifacts.readArtifact("Lottery")).abi;

        let errorThrown = false;
        try {
            await player1Client.writeContract({
                address: lotteryAddress,
                abi: lotteryAbi,
                functionName: "enterTheGame",
                value: parseEther("0.0001"),
            });
        } catch (error: any) {
            errorThrown = true;
            expect(error.message).to.include("GIVE ME 0.001 ETH");
        }

        expect(errorThrown).to.be.true;
    });

    it("play game with player (ERROR)", async () => {
        const lotteryAbi = (await hre.artifacts.readArtifact("Lottery")).abi;

        let errorThrown = false;

        try {
            await player1Client.writeContract({
                address: lotteryAddress,
                abi: lotteryAbi,
                functionName: "pickWinner",
            });
        } catch (error: any) {
            expect(error.message).to.include("Only manager do it");
            errorThrown = true;
        }

        expect(errorThrown).to.be.true;

    });

});
