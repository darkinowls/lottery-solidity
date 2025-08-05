pragma solidity >=0.7.0 <0.9.0;

contract Lottery {

    address public manager; //readonly
    address[] public players;
    mapping(address => uint) public inGame;
    uint public currentGameId;

    constructor() {
        manager = msg.sender;
        currentGameId = 1;
    }

    function getAllPlayers() public restricted view returns (address[] memory) {
        return players;
    }

    function isPlayerInGame(address player) public view returns (uint) {
        return inGame[player];
    }

    function getPlayerNumber() public view returns (uint)  {
        return players.length;
    }

    function enterTheGame() public payable {
        require(msg.value == 0.001 ether, "GIVE ME 0.001 ETH");
        require(inGame[msg.sender] != currentGameId, "You are already in the game");
        address player = msg.sender;
        players.push(player);
        inGame[msg.sender] = currentGameId;
    }

    function isPlayerInside() public view returns (bool) {
        return inGame[msg.sender] == currentGameId;
    }

    modifier restricted(){
        require(msg.sender == manager, "Only manager do it");
        _;
    }

    function pickWinner() public restricted {
        require(players.length > 0, "No players joined");

        uint index = getRandom() % players.length;
        address winner = players[index];

        payable(manager).transfer(0.0001 ether * players.length);

        payable(winner).transfer(address(this).balance);

        delete players;
        currentGameId++;
    }

    function getRandom() public restricted view returns (uint) {
        return uint(
            keccak256(
                abi.encodePacked(block.timestamp, block.prevrandao, players)
            )
        );
    }


}