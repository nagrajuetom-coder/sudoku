import React, { useState, useEffect, useCallback } from 'react';
import './SudokuGame.css';

const SudokuGame = () => {
  const [board, setBoard] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [solution, setSolution] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [originalBoard, setOriginalBoard] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [selectedCell, setSelectedCell] = useState({ row: -1, col: -1 });
  const [difficulty, setDifficulty] = useState('easy');
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [message, setMessage] = useState('');

  // Sample puzzles (you can expand this with more real puzzles)
  const puzzles = {
    easy: [
      // Puzzle 1
      [
        [5,3,0,0,7,0,0,0,0],
        [6,0,0,1,9,5,0,0,0],
        [0,9,8,0,0,0,0,6,0],
        [8,0,0,0,6,0,0,0,3],
        [4,0,0,8,0,3,0,0,1],
        [7,0,0,0,2,0,0,0,6],
        [0,6,0,0,0,0,2,8,0],
        [0,0,0,4,1,9,0,0,5],
        [0,0,0,0,8,0,0,7,9]
      ],
      // Add 9 more easy puzzles here...
      // For demo, we'll reuse with slight variations or you can add real ones
    ],
    medium: [ /* Add 10 medium puzzles */ ],
    hard: [ /* Add 10 hard puzzles */ ]
  };

  // For demo purposes - we'll use the same puzzle and modify slightly for different indices
  const getPuzzle = (level, index) => {
    let basePuzzle = puzzles.easy[0]; // Using easy as base for demo

    if (level === 'medium') {
      basePuzzle = JSON.parse(JSON.stringify(basePuzzle));
      // Remove more cells for medium
      basePuzzle[2][2] = 0; basePuzzle[4][4] = 0; basePuzzle[6][6] = 0;
    }
    if (level === 'hard') {
      basePuzzle = JSON.parse(JSON.stringify(basePuzzle));
      // Remove even more cells
      for (let i = 0; i < 9; i += 3) {
        for (let j = 0; j < 9; j += 3) {
          if (Math.random() > 0.6) basePuzzle[i][j] = 0;
        }
      }
    }
    return basePuzzle;
  };

  const solveSudoku = (board) => {
    const newBoard = board.map(row => [...row]);
    
    const isValid = (board, row, col, num) => {
      for (let x = 0; x < 9; x++) {
        if (board[row][x] === num || board[x][col] === num) return false;
      }
      const startRow = row - row % 3;
      const startCol = col - col % 3;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          if (board[i + startRow][j + startCol] === num) return false;
        }
      }
      return true;
    };

    const solve = (board) => {
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (board[row][col] === 0) {
            for (let num = 1; num <= 9; num++) {
              if (isValid(board, row, col, num)) {
                board[row][col] = num;
                if (solve(board)) return true;
                board[row][col] = 0;
              }
            }
            return false;
          }
        }
      }
      return true;
    };

    solve(newBoard);
    return newBoard;
  };

  const loadNewPuzzle = useCallback(() => {
    const puzzle = getPuzzle(difficulty, puzzleIndex);
    const solved = solveSudoku(puzzle);
    
    setBoard(puzzle.map(row => [...row]));
    setSolution(solved);
    setOriginalBoard(puzzle.map(row => [...row]));
    setTimer(0);
    setGameWon(false);
    setMessage('');
    setSelectedCell({ row: -1, col: -1 });
    setIsRunning(true);
  }, [difficulty, puzzleIndex]);

  // Timer
  useEffect(() => {
    let interval;
    if (isRunning && !gameWon) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, gameWon]);

  // Load initial puzzle
  useEffect(() => {
    loadNewPuzzle();
  }, [loadNewPuzzle]);

  const handleCellClick = (row, col) => {
    if (originalBoard[row][col] !== 0) return; // Can't change original numbers
    setSelectedCell({ row, col });
  };

  const handleNumberInput = (num) => {
    if (selectedCell.row === -1 || selectedCell.col === -1) return;
    if (originalBoard[selectedCell.row][selectedCell.col] !== 0) return;

    const newBoard = board.map(row => [...row]);
    newBoard[selectedCell.row][selectedCell.col] = num;
    setBoard(newBoard);

    // Check if puzzle is solved
    if (isSolved(newBoard)) {
      setGameWon(true);
      setIsRunning(false);
      setMessage('🎉 Congratulations! You solved the puzzle!');
    }
  };

  const isSolved = (currentBoard) => {
    return currentBoard.every((row, i) =>
      row.every((cell, j) => cell === solution[i][j])
    );
  };

  const resetPuzzle = () => {
    setBoard(originalBoard.map(row => [...row]));
    setTimer(0);
    setGameWon(false);
    setMessage('');
    setIsRunning(true);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const changeDifficulty = (newDifficulty) => {
    setDifficulty(newDifficulty);
    setPuzzleIndex(0);
  };

  const nextPuzzle = () => {
    const nextIndex = (puzzleIndex + 1) % 10;
    setPuzzleIndex(nextIndex);
  };

  return (
    <div className="sudoku-container">
      <h1>Sudoku Game</h1>

      {/* Controls */}
      <div className="controls">
        <div className="difficulty-buttons">
          {['easy', 'medium', 'hard'].map((level) => (
            <button
              key={level}
              className={`difficulty-btn ${difficulty === level ? 'active' : ''}`}
              onClick={() => changeDifficulty(level)}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>

        <div className="puzzle-info">
          Puzzle {puzzleIndex + 1} / 10
        </div>

        <div className="timer">
          ⏱ {formatTime(timer)}
        </div>
      </div>

      {/* Message */}
      {message && <div className="message">{message}</div>}

      {/* Sudoku Board */}
      <div className="sudoku-board">
        {board.map((row, rowIndex) => (
          row.map((cell, colIndex) => {
            const isOriginal = originalBoard[rowIndex][colIndex] !== 0;
            const isSelected = selectedCell.row === rowIndex && selectedCell.col === colIndex;
            
            // Highlight 3x3 box
            const boxRow = Math.floor(rowIndex / 3);
            const boxCol = Math.floor(colIndex / 3);
            const isBoxHighlight = (boxRow === Math.floor(selectedCell.row / 3) && 
                                  boxCol === Math.floor(selectedCell.col / 3));

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`sudoku-cell 
                  ${isOriginal ? 'original' : ''}
                  ${isSelected ? 'selected' : ''}
                  ${(rowIndex + 1) % 3 === 0 ? 'bottom-border' : ''}
                  ${(colIndex + 1) % 3 === 0 ? 'right-border' : ''}
                  ${isBoxHighlight && !isSelected ? 'box-highlight' : ''}
                `}
                onClick={() => handleCellClick(rowIndex, colIndex)}
              >
                {cell !== 0 ? cell : ''}
              </div>
            );
          })
        ))}
      </div>

      {/* Number Pad */}
      <div className="number-pad">
        {[1,2,3,4,5,6,7,8,9].map(num => (
          <button
            key={num}
            className="number-btn"
            onClick={() => handleNumberInput(num)}
          >
            {num}
          </button>
        ))}
        <button className="erase-btn" onClick={() => handleNumberInput(0)}>
          Erase
        </button>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons">
        <button onClick={resetPuzzle} className="reset-btn">
          Reset Puzzle
        </button>
        <button onClick={nextPuzzle} className="next-btn">
          Next Puzzle
        </button>
      </div>

      {/* Win Screen Overlay */}
      {gameWon && (
        <div className="win-overlay">
          <div className="win-content">
            <h2>🎉 Puzzle Solved!</h2>
            <p>Time: {formatTime(timer)}</p>
            <button onClick={nextPuzzle}>Play Next Puzzle</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SudokuGame;