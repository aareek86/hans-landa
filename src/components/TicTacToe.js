import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const TicTacToe = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [gameMode, setGameMode] = useState(null); // 'bot' or 'dual'
  const [winner, setWinner] = useState(null);

  const calculateWinner = (squares) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return squares.includes(null) ? null : 'Draw';
  };

  const makeBotMove = (currentBoard) => {
    // Strategic Bot Logic
    const available = currentBoard.map((v, i) => v === null ? i : null).filter(v => v !== null);
    if (available.length === 0) return;

    // 1. Can bot win now?
    for (let i of available) {
      const copy = [...currentBoard];
      copy[i] = 'O';
      if (calculateWinner(copy) === 'O') return i;
    }

    // 2. Must bot block human's win?
    for (let i of available) {
      const copy = [...currentBoard];
      copy[i] = 'X';
      if (calculateWinner(copy) === 'X') return i;
    }

    // 3. Take center if available
    if (available.includes(4)) return 4;

    // 4. Random available move
    return available[Math.floor(Math.random() * available.length)];
  };

  useEffect(() => {
    if (gameMode === 'bot' && !isXNext && !winner) {
      const timer = setTimeout(() => {
        const botMoveIndex = makeBotMove(board);
        if (botMoveIndex !== undefined) {
          handleClick(botMoveIndex);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isXNext, gameMode, winner, board]);

  const handleClick = (i) => {
    const squares = [...board];
    if (winner || squares[i]) return;

    squares[i] = isXNext ? 'X' : 'O';
    setBoard(squares);
    
    const newWinner = calculateWinner(squares);
    if (newWinner) {
      setWinner(newWinner);
    } else {
      setIsXNext(!isXNext);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
  };

  if (!gameMode) {
    return (
      <View style={styles.menuContainer}>
        <Text style={styles.menuTitle}>Choose Your Battle</Text>
        <TouchableOpacity 
          style={[styles.menuButton, styles.botButton]} 
          onPress={() => setGameMode('bot')}
        >
          <Text style={styles.menuButtonEmoji}>🤖</Text>
          <Text style={styles.menuButtonMainText}>VS Computer</Text>
          <Text style={styles.menuButtonSubText}>Strategic Battle</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.menuButton, styles.dualButton]} 
          onPress={() => setGameMode('dual')}
        >
          <Text style={styles.menuButtonEmoji}>👥</Text>
          <Text style={styles.menuButtonMainText}>Local Multiplayer</Text>
          <Text style={styles.menuButtonSubText}>Play with a friend</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const status = winner 
    ? (winner === 'Draw' ? "It's a Tie!" : `🏅 Winner: ${winner}`) 
    : `Current Turn: ${isXNext ? 'X' : 'O'}`;

  return (
    <View style={styles.container}>
      <View style={styles.gameHeader}>
        <TouchableOpacity style={styles.backButton} onPress={() => { setGameMode(null); resetGame(); }}>
          <Text style={styles.backButtonText}>← Change Mode</Text>
        </TouchableOpacity>
        <Text style={styles.statusText}>{status}</Text>
      </View>

      <View style={styles.boardContainer}>
        <View style={styles.board}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <TouchableOpacity 
              key={i} 
              style={[
                styles.square, 
                board[i] === 'X' ? styles.squareX : board[i] === 'O' ? styles.squareO : {}
              ]} 
              onPress={() => handleClick(i)}
              disabled={gameMode === 'bot' && !isXNext}
            >
              <Text style={[
                styles.squareText,
                board[i] === 'X' ? styles.textX : styles.textO
              ]}>{board[i]}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
          <Text style={styles.resetButtonText}>🔄 Clear Board</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  menuContainer: {
    width: '100%',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2C3E50',
    marginBottom: 40,
    letterSpacing: 1,
  },
  menuButton: {
    width: width > 400 ? 350 : width * 0.85,
    height: 120,
    borderRadius: 20,
    marginBottom: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  botButton: {
    backgroundColor: '#4E54C8', // Modern Purple
  },
  dualButton: {
    backgroundColor: '#FF416C', // Modern Pink/Red
  },
  menuButtonEmoji: {
    fontSize: 32,
    marginBottom: 5,
  },
  menuButtonMainText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  menuButtonSubText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  gameHeader: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 30,
  },
  backButton: {
    marginBottom: 15,
  },
  backButtonText: {
    color: '#3498DB',
    fontWeight: '600',
    fontSize: 14,
  },
  statusText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2C3E50',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  boardContainer: {
    padding: 15,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  board: {
    width: 300,
    height: 300,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  square: {
    width: 90,
    height: 90,
    backgroundColor: '#F8F9FA',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  squareX: {
    backgroundColor: '#EBF5FB',
  },
  squareO: {
    backgroundColor: '#FEF5F6',
  },
  squareText: {
    fontSize: 40,
    fontWeight: '800',
  },
  textX: {
    color: '#3498DB',
  },
  textO: {
    color: '#E74C3C',
  },
  controls: {
    marginTop: 30,
  },
  resetButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    backgroundColor: '#34495E',
    borderRadius: 12,
  },
  resetButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default TicTacToe;
