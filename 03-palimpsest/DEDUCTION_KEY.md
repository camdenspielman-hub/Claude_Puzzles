# Palimpsest — deduction key

This is a complete, machine-checked chain of reasoning from the printed clues to the unique solution. It has 295 steps.

**How to read it.** Cells are named by row and column inside the grid being discussed (R1C1 is its top-left cell). A fold cell has two names, one per grid; the key always uses the name in the grid whose rule is being applied.

- Printed cells (corner-notched givens, the Duel's void diagonal, squares under chess pieces) are taken as read.
- A plain step applies **one clue or one rule instance** to what is already known, and lists everything that it forces. Nothing else is assumed.
- A **what-if** step (there are 38) supposes one cell is ink or paper, follows the listed forced consequences, and reaches a clue that can no longer be satisfied. The cell is therefore the opposite. The longest what-if chain is 9 links; most are 1–3.

The order below is one valid solve path. It crosses the folds 49 times, which is the point: no grid can be finished on its own.

The same key is built into the game (the **Key** button), where each step can be clicked to highlight its cells on the board.

## II · Drip

1. Column 4 is one unbroken drip from the top edge ⇒ **paper** R2C4, R3C4, R4C4, R5C4, R6C4, R7C4
2. Column 5 is one unbroken drip from the top edge ⇒ **ink** R1C5, R2C5, R3C5
3. Column 6 is one unbroken drip from the top edge ⇒ **ink** R1C6, R2C6, R3C6, R4C6, R5C6
4. Drips 3 and 4 are neighbours, so their lengths differ ⇒ **ink** R1C3

## III · Conch

5. The growth law at R1C2 (from the three cells below it) ⇒ **ink** R2C1
6. The growth law at R1C4 (from the three cells below it) ⇒ **ink** R2C3
7. The growth law at R1C3 (from the three cells below it) ⇒ **paper** R1C3
8. The growth law at R2C5 (from the three cells below it) ⇒ **paper** R3C4
9. The growth law at R3C4 (from the three cells below it) ⇒ **ink** R4C3
10. The growth law at R3C6 (from the three cells below it) ⇒ **paper** R4C6, R4C7

## IV · Duel

11. Duel 1–2 had exactly one winner (R1C2 and R2C1 are opposites) ⇒ **paper** R1C2
12. Duel 1–3 had exactly one winner (R1C3 and R3C1 are opposites) ⇒ **paper** R1C3
13. Duel 2–5 had exactly one winner (R2C5 and R5C2 are opposites) ⇒ **paper** R5C2
14. Duel 3–4 had exactly one winner (R3C4 and R4C3 are opposites) ⇒ **ink** R3C4

## V · Dice

15. Block A must be a legal die face ⇒ die A ∈ {1,2,3,4,5} · **paper** R1C2, R2C3
16. Block C must be a legal die face ⇒ die C ∈ {2,3,4,5,6} · **ink** R3C7
17. Block D must be a legal die face ⇒ die D ∈ {2,3,4,5,6} · **ink** R6C3
18. Block E must be a legal die face ⇒ die E ∈ {2,3,4,5,6} · **ink** R6C4
19. Block H must be a legal die face ⇒ die H = 6 · **ink** R7C4, R7C6, R8C4, R9C4, R9C6 · **paper** R7C5, R8C5, R9C5
20. Tens column of the sum: B + E + carry = H (+10 if it carries) ⇒ die B ∈ {1,2,3,4}; die E ∈ {2,3,4,5}; carry out of the tens column = 0
21. Block B must be a legal die face ⇒ **paper** R1C5, R2C4, R2C6, R3C5
22. Block E must be a legal die face ⇒ **paper** R4C5, R5C4, R5C6, R6C5
23. Hundreds column of the sum: A + D + carry = G, with nothing left over ⇒ die A ∈ {1,2,3,4}; die D ∈ {2,3,4,5}; die G ∈ {3,4,5,6}
24. Block D must be a legal die face ⇒ **paper** R4C2, R5C1, R5C3, R6C2
25. Die A < die B ⇒ die A ∈ {1,2,3}; die B ∈ {2,3,4}
26. Tens column of the sum: B + E + carry = H (+10 if it carries) ⇒ die E ∈ {2,3,4}
27. Die D < die A ⇒ die D = 2; die A = 3
28. Block A must be a legal die face ⇒ **ink** R2C2
29. Block D must be a legal die face ⇒ **paper** R4C3, R5C2, R6C1
30. Hundreds column of the sum: A + D + carry = G, with nothing left over ⇒ die G = 5
31. Block G must be a legal die face ⇒ **ink** R7C1, R7C3, R8C2, R9C1, R9C3 · **paper** R7C2, R8C1, R8C3, R9C2
32. Die A < die B ⇒ die B = 4
33. Block B must be a legal die face ⇒ **ink** R1C4, R1C6, R3C4, R3C6 · **paper** R2C5
34. Tens column of the sum: B + E + carry = H (+10 if it carries) ⇒ die E = 2; carry out of the ones column = 0
35. Block E must be a legal die face ⇒ **paper** R4C4, R5C5, R6C6
36. Ones column of the sum: C + F = I (+10 if it carries) ⇒ die C ∈ {2,3,4,5}; die F ∈ {1,2,3,4}; die I ∈ {3,4,5,6}
37. Block C must be a legal die face ⇒ **paper** R1C8, R2C7, R2C9, R3C8
38. Block F must be a legal die face ⇒ **paper** R4C8, R5C7, R5C9, R6C8

## IV · Duel

39. Duel 5–7 had exactly one winner (R5C7 and R7C5 are opposites) ⇒ **ink** R7C5
40. Duel 6–7 had exactly one winner (R6C7 and R7C6 are opposites) ⇒ **paper** R7C6
41. Duelist 5 won exactly 4 ⇒ **ink** R5C1, R5C3, R5C4, R5C6
42. Duel 1–5 had exactly one winner (R1C5 and R5C1 are opposites) ⇒ **paper** R1C5
43. Duel 3–5 had exactly one winner (R3C5 and R5C3 are opposites) ⇒ **paper** R3C5
44. Duel 4–5 had exactly one winner (R4C5 and R5C4 are opposites) ⇒ **paper** R4C5
45. Duel 5–6 had exactly one winner (R5C6 and R6C5 are opposites) ⇒ **paper** R6C5

## V · Dice

46. Block A must be a legal die face ⇒ **ink** R3C3 · **paper** R1C3

## VII · Petri

47. Row 4 holds exactly 0 living cells ⇒ **paper** R4C1, R4C2, R4C3, R4C4, R4C5, R4C6, R4C7

## VIII · Gambit

48. A pawn on R2C4 would have to be capturable by some piece ⇒ **paper** R2C4
49. A pawn on R6C4 would have to be capturable by some piece ⇒ **paper** R6C4
50. A pawn on R7C5 would have to be capturable by some piece ⇒ **paper** R7C5
51. A pawn on R7C6 would have to be capturable by some piece ⇒ **paper** R7C6
52. A pawn on R8C2 would have to be capturable by some piece ⇒ **paper** R8C2
53. A pawn on R8C8 would have to be capturable by some piece ⇒ **paper** R8C8
54. ♝ on R7C8 can move to exactly 3 empty squares ⇒ **paper** R6C7, R5C6
55. ♝ on R3C6 can move to exactly 7 empty squares ⇒ **paper** R4C5
56. ♝ on R7C8 can move to exactly 3 empty squares ⇒ **ink** R3C4, R8C7
57. ♞ on R8C6 can move to exactly 1 empty squares ⇒ **ink** R7C4
58. A pawn on R8C5 would have to be capturable by some piece ⇒ **paper** R8C5

## IX · Mobile

59. Beam 4 carries at least one weight and balances on its pivot ⇒ **paper** R4C7
60. Beam 7 carries at least one weight and balances on its pivot ⇒ **ink** R7C6, R7C7 · **paper** R7C1, R7C2, R7C3, R7C4, R7C5
61. Column 3 holds exactly 0 weights ⇒ **paper** R1C3, R2C3, R3C3, R4C3, R5C3, R6C3
62. Beam 3 carries at least one weight and balances on its pivot ⇒ **paper** R3C4

## X · Census

63. Counting the marks in row ‹3› ⇒ the count of row ‹3› ∈ {0,1,2,3,4,5}
64. Counting the marks in column ‹3› ⇒ the count of column ‹3› ∈ {0,1,2,3,4,5,6}
65. Counting the marks in column ‹2› ⇒ the count of column ‹2› ∈ {0,1,2,3,4,5,6}
66. The census must describe itself (each line holds as many marks as there are crossing lines whose count equals its label) ⇒ the count of row ‹0› = 3; the count of row ‹1› = 2; the count of row ‹2› = 1; the count of row ‹3› = 1; the count of row ‹4› = 0; the count of row ‹5› = 0; the count of row ‹6› = 0; the count of column ‹0› = 3; the count of column ‹1› = 2; the count of column ‹2› = 1; the count of column ‹3› = 1; the count of column ‹4› = 0; the count of column ‹5› = 0; the count of column ‹6› = 0
67. Counting the marks in row ‹6› ⇒ **paper** R4C1, R4C2, R4C3, R4C4, R4C5, R4C6, R4C7
68. Counting the marks in row ‹5› ⇒ **paper** R5C1, R5C2, R5C3, R5C4, R5C5, R5C6, R5C7
69. Counting the marks in row ‹4› ⇒ **paper** R7C1, R7C2, R7C3, R7C4, R7C5, R7C6, R7C7
70. Counting the marks in column ‹5› ⇒ **paper** R1C2, R2C2, R3C2, R6C2
71. Counting the marks in column ‹6› ⇒ **paper** R1C3, R2C3, R3C3, R6C3
72. Counting the marks in column ‹4› ⇒ **paper** R1C4, R2C4, R3C4, R6C4

## XI · Nocturne

73. Column 4 sounds exactly one note ⇒ **paper** R1C4, R3C4, R4C4, R5C4, R6C4, R7C4, R8C4
74. Pitch row 2 is used exactly once ⇒ **paper** R2C1, R2C2, R2C3, R2C5, R2C6, R2C7, R2C8
75. Column 1 sounds exactly one note ⇒ **paper** R1C1, R4C1, R5C1, R7C1
76. Column 2 sounds exactly one note ⇒ **paper** R3C2, R5C2, R6C2, R8C2
77. Column 3 sounds exactly one note ⇒ **paper** R1C3, R3C3, R5C3
78. Column 5 sounds exactly one note ⇒ **paper** R1C5, R3C5, R4C5
79. Column 6 sounds exactly one note ⇒ **paper** R4C6, R5C6, R6C6, R8C6
80. Column 7 sounds exactly one note ⇒ **paper** R1C7, R4C7, R7C7
81. Column 8 sounds exactly one note ⇒ **paper** R1C8, R3C8

## VI · Mirrors

82. **What if** VI R1C4 were ink?
    - ✗ VI: “Beam B must travel between its two ports (top of column 4 and left of row 3)” can no longer be satisfied.

    So VI R1C4 is **paper**.
83. **What if** VI R1C5 were ink?
    - ✗ VI: “Beam C must travel between its two ports (top of column 5 and bottom of column 6)” can no longer be satisfied.

    So VI R1C5 is **paper**.
84. **What if** VI R5C6 were ink?
    - ✗ VI: “Beam E must travel between its two ports (right of row 5 and bottom of column 4)” can no longer be satisfied.

    So VI R5C6 is **paper**.
85. **What if** VI R5C7 were ink?
    - ✗ VI: “Beam E must travel between its two ports (right of row 5 and bottom of column 4)” can no longer be satisfied.

    So VI R5C7 is **paper**.
86. Beam G must travel between its two ports (bottom of column 1 and left of row 1) ⇒ **paper** R6C1, R7C1
87. Beam E must travel between its two ports (right of row 5 and bottom of column 4) ⇒ **paper** R7C4
88. Beam H must travel between its two ports (bottom of column 7 and left of row 4) ⇒ **paper** R4C1

## VII · Petri

89. Still-life law at R3C7 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R3C7

## VI · Mirrors

90. Beam A must travel between its two ports (top of column 3 and bottom of column 3) ⇒ **paper** R7C3
91. **What if** VI R1C1 were ink?
    - V: Block I must be a legal die face ⇒ **ink** R7C9, R9C8, R9C9 · **paper** R8C8, R8C9
    - ✗ VI: “Beam B must travel between its two ports (top of column 4 and left of row 3)” can no longer be satisfied.

    So VI R1C1 is **paper**.

## V · Dice

92. Block I must be a legal die face ⇒ **paper** R9C8

## VI · Mirrors

93. Beam B must travel between its two ports (top of column 4 and left of row 3) ⇒ **ink** R3C4 · **paper** R2C4, R3C2, R3C3
94. Beam A must travel between its two ports (top of column 3 and bottom of column 3) ⇒ **paper** R5C3, R6C3
95. Beam D must travel between its two ports (top of column 6 and right of row 1) ⇒ **ink** R1C6 · **paper** R1C7
96. Beam E must travel between its two ports (right of row 5 and bottom of column 4) ⇒ **ink** R5C2, R6C2, R6C4 · **paper** R5C4, R5C5
97. Beam F must travel between its two ports (right of row 6 and right of row 7) ⇒ **ink** R2C6, R2C7
98. Beam A must travel between its two ports (top of column 3 and bottom of column 3) ⇒ **paper** R1C3
99. Beam C must travel between its two ports (top of column 5 and bottom of column 6) ⇒ **paper** R2C5
100. Beam A must travel between its two ports (top of column 3 and bottom of column 3) ⇒ **paper** R2C3, R4C3
101. Beam G must travel between its two ports (bottom of column 1 and left of row 1) ⇒ **paper** R2C2
102. Beam H must travel between its two ports (bottom of column 7 and left of row 4) ⇒ **paper** R4C2

## V · Dice

103. Block I must be a legal die face ⇒ die I = 3 · **ink** R7C9, R8C8, R9C7 · **paper** R7C7, R8C7
104. Ones column of the sum: C + F = I (+10 if it carries) ⇒ die C = 2; die F = 1
105. Block C must be a legal die face ⇒ **paper** R1C7, R2C8, R3C9
106. Block F must be a legal die face ⇒ **ink** R5C8 · **paper** R4C7, R4C9, R6C7, R6C9

## VI · Mirrors

107. Beam G must travel between its two ports (bottom of column 1 and left of row 1) ⇒ **ink** R5C1
108. **What if** VI R3C7 were ink?
    - VI: Beam F must travel between its two ports (right of row 6 and right of row 7) ⇒ **ink** R7C6 · **paper** R6C7, R7C7
    - ✗ VI: “Beam H must travel between its two ports (bottom of column 7 and left of row 4)” can no longer be satisfied.

    So VI R3C7 is **paper**.
109. Beam C must travel between its two ports (top of column 5 and bottom of column 6) ⇒ **ink** R7C5, R7C6
110. Beam H must travel between its two ports (bottom of column 7 and left of row 4) ⇒ **paper** R7C7
111. Beam F must travel between its two ports (right of row 6 and right of row 7) ⇒ **ink** R6C7 · **paper** R3C6
112. Beam H must travel between its two ports (bottom of column 7 and left of row 4) ⇒ **ink** R4C4 · **paper** R6C5
113. Beam C must travel between its two ports (top of column 5 and bottom of column 6) ⇒ **paper** R3C5, R4C5

## VIII · Gambit

114. **What if** VIII R8C3 were ink?
    - VIII: A pawn on R8C3 would have to be capturable by some piece ⇒ **paper** R2C3, R3C3, R4C3, R5C3, R6C3, R7C3
    - ✗ VIII: “♜ on R1C3 can move to exactly 5 empty squares” can no longer be satisfied.

    So VIII R8C3 is **paper**.

## IX · Mobile

115. **What if** IX R1C1 were paper?
    - IX: Beam 1 carries at least one weight and balances on its pivot ⇒ **ink** R1C2, R1C5 · **paper** R1C4, R1C6, R1C7
    - ✗ IX: “Beam 1 carries exactly 4 weights” can no longer be satisfied.

    So IX R1C1 is **ink**.
116. **What if** IX R1C2 were paper?
    - IX: Beam 1 carries at least one weight and balances on its pivot ⇒ **ink** R1C6 · **paper** R1C4, R1C5, R1C7
    - ✗ IX: “Beam 1 carries exactly 4 weights” can no longer be satisfied.

    So IX R1C2 is **ink**.
117. **What if** IX R2C5 were ink?
    - IX: Beam 2 carries at least one weight and balances on its pivot ⇒ **ink** R2C1, R2C6 · **paper** R2C2, R2C7
    - ✗ IX: “Beam 2 carries exactly 2 weights” can no longer be satisfied.

    So IX R2C5 is **paper**.
118. **What if** IX R5C1 were ink?
    - IX: Beam 5 carries at least one weight and balances on its pivot ⇒ **ink** R5C4, R5C6, R5C7 · **paper** R5C2, R5C5
    - ✗ IX: “Beam 5 carries exactly 2 weights” can no longer be satisfied.

    So IX R5C1 is **paper**.
119. Beam 5 carries at least one weight and balances on its pivot ⇒ **paper** R5C6

## X · Census

120. Counting the marks in row ‹0› ⇒ **ink** R1C1, R1C5, R1C7
121. Counting the marks in column ‹2› ⇒ **paper** R2C7, R6C7

## IX · Mobile

122. Beam 5 carries at least one weight and balances on its pivot ⇒ **ink** R5C7
123. Beam 6 carries at least one weight and balances on its pivot ⇒ **ink** R6C4
124. Beam 5 carries exactly 2 weights ⇒ **paper** R5C4, R5C5
125. Column 4 holds exactly 1 weights ⇒ **paper** R1C4, R2C4, R4C4
126. Beam 1 carries at least one weight and balances on its pivot ⇒ **ink** R1C5, R1C6 · **paper** R1C7
127. Beam 4 carries at least one weight and balances on its pivot ⇒ **ink** R4C1

## VIII · Gambit

128. A pawn on R6C1 would have to be capturable by some piece ⇒ **paper** R5C1

## XI · Nocturne

129. Column 7 sounds exactly one note ⇒ **paper** R3C7, R5C7, R8C7
130. Pitch row 6 is used exactly once ⇒ **paper** R6C1, R6C3, R6C5
131. Column 1 sounds exactly one note ⇒ **ink** R3C1 · **paper** R8C1
132. Column 2 sounds exactly one note ⇒ **ink** R7C2 · **paper** R1C2, R4C2
133. Column 3 sounds exactly one note ⇒ **ink** R4C3 · **paper** R7C3, R8C3
134. Column 5 sounds exactly one note ⇒ **ink** R8C5 · **paper** R5C5, R7C5
135. Column 6 sounds exactly one note ⇒ **ink** R1C6 · **paper** R3C6, R7C6
136. Column 8 sounds exactly one note ⇒ **ink** R5C8 · **paper** R4C8

## X · Census

137. Counting the marks in row ‹3› ⇒ **ink** R3C5
138. Counting the marks in column ‹1› ⇒ **ink** R6C1

## III · Conch

139. **What if** III R3C1 were ink?
    - III: The growth law at R2C2 (from the three cells below it) ⇒ **paper** R3C2, R3C3
    - ✗ III: “The growth law at R2C3 (from the three cells below it)” can no longer be satisfied.

    So III R3C1 is **paper**.

## VIII · Gambit

140. **What if** VIII R3C2 were ink?
    - VII: Column 7 holds exactly 3 living cells ⇒ **paper** R6C7
    - VII: Still-life law at R7C7 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R6C6, R7C6
    - ✗ VIII: “A pawn on R2C1 would have to be capturable by some piece” can no longer be satisfied.

    So VIII R3C2 is **paper**.

## IX · Mobile

141. **What if** IX R2C2 were paper?
    - IX: Beam 2 carries at least one weight and balances on its pivot ⇒ **ink** R2C7 · **paper** R2C6
    - VIII: A pawn on R8C1 would have to be capturable by some piece ⇒ **paper** R8C1
    - ✗ IX: “Column 6 holds exactly 5 weights” can no longer be satisfied.

    So IX R2C2 is **ink**.
142. Beam 2 carries at least one weight and balances on its pivot ⇒ **ink** R2C6
143. Beam 2 carries exactly 2 weights ⇒ **paper** R2C1, R2C7
144. Column 1 holds exactly 4 weights ⇒ **ink** R3C1, R6C1
145. Beam 3 carries at least one weight and balances on its pivot ⇒ **ink** R3C6
146. Beam 6 carries at least one weight and balances on its pivot ⇒ **ink** R6C6, R6C7 · **paper** R6C5
147. Beam 3 carries exactly 2 weights ⇒ **paper** R3C2, R3C5
148. Column 6 holds exactly 5 weights ⇒ **paper** R4C6
149. Beam 4 carries at least one weight and balances on its pivot ⇒ **ink** R4C5 · **paper** R4C2

## VIII · Gambit

150. A pawn on R7C1 would have to be capturable by some piece ⇒ **paper** R5C3
151. A pawn on R8C1 would have to be capturable by some piece ⇒ **paper** R5C4, R6C3

## X · Census

152. Counting the marks in row ‹2› ⇒ **paper** R2C5
153. Counting the marks in column ‹0› ⇒ **ink** R6C5
154. Counting the marks in row ‹1› ⇒ **paper** R6C6

## VIII · Gambit

155. **What if** VIII R1C2 were ink?
    - VII: Column 7 holds exactly 3 living cells ⇒ **paper** R6C7
    - VII: Still-life law at R5C7 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R5C6, R6C6
    - VII: Still-life law at R6C7 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R7C6
    - ✗ VIII: “A pawn on R2C1 would have to be capturable by some piece” can no longer be satisfied.

    So VIII R1C2 is **paper**.
156. ♜ on R1C3 can move to exactly 5 empty squares ⇒ **paper** R1C4
157. ♝ on R3C6 can move to exactly 7 empty squares ⇒ **ink** R2C7, R5C8 · **paper** R4C7
158. A pawn on R6C8 would have to be capturable by some piece ⇒ **paper** R6C8
159. ♛ on R4C8 can move to exactly 5 empty squares ⇒ **paper** R3C7

## VII · Petri

160. Column 7 holds exactly 3 living cells ⇒ **ink** R6C7

## VIII · Gambit

161. A pawn on R2C2 would have to be capturable by some piece ⇒ **paper** R3C3
162. ♝ on R4C4 can move to exactly 5 empty squares ⇒ **paper** R3C5

## VII · Petri

163. **What if** VII R7C6 were paper?
    - VII: Still-life law at R6C7 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R5C6, R6C6
    - ✗ VII: “Still-life law at R5C7 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R7C6 is **ink**.
164. Still-life law at R7C7 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R6C6
165. Still-life law at R6C7 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R5C6

## VIII · Gambit

166. ♛ on R4C1 can move to exactly 7 empty squares ⇒ **ink** R4C3 · **paper** R4C2, R2C3, R5C2
167. ♜ on R1C3 can move to exactly 5 empty squares ⇒ **ink** R1C6 · **paper** R1C5
168. ♛ on R4C8 can move to exactly 5 empty squares ⇒ **paper** R5C7
169. ♚ on R1C7 can move to exactly 3 empty squares ⇒ **paper** R2C8, R2C6
170. ♛ on R4C8 can move to exactly 5 empty squares ⇒ **ink** R4C6
171. ♞ on R6C5 can move to exactly 4 empty squares ⇒ **paper** R7C7, R7C3
172. ♝ on R4C4 can move to exactly 5 empty squares ⇒ **ink** R5C5

## VII · Petri

173. **What if** VII R5C2 were paper?
    - VII: Row 5 holds exactly 5 living cells ⇒ **ink** R5C1, R5C3
    - VII: Still-life law at R5C1 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R6C1, R6C2
    - VII: Still-life law at R6C2 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R7C1, R7C2, R7C3
    - ✗ VII: “Row 7 holds exactly 5 living cells” can no longer be satisfied.

    So VII R5C2 is **ink**.
174. **What if** VII R7C2 were paper?
    - VII: Row 7 holds exactly 5 living cells ⇒ **ink** R7C1
    - VII: Still-life law at R7C1 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R6C1, R6C2
    - VII: Still-life law at R5C1 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R5C1
    - ✗ VII: “Still-life law at R6C1 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R7C2 is **ink**.
175. **What if** VII R7C5 were paper?
    - VII: Still-life law at R7C6 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R6C5
    - VII: Row 7 holds exactly 5 living cells ⇒ **ink** R7C4
    - VII: Still-life law at R6C5 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R6C4
    - ✗ VII: “Still-life law at R7C5 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R7C5 is **ink**.
176. **What if** VII R6C5 were ink?
    - VII: Still-life law at R6C5 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R5C4, R5C5
    - ✗ VII: “Row 5 holds exactly 5 living cells” can no longer be satisfied.

    So VII R6C5 is **paper**.
177. Still-life law at R5C6 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R5C5
178. Still-life law at R4C6 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R3C5
179. **What if** VII R7C4 were paper?
    - VII: Still-life law at R7C5 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R6C4
    - VII: Row 7 holds exactly 5 living cells ⇒ **ink** R7C3
    - VII: Still-life law at R6C3 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R6C3
    - ✗ VII: “Still-life law at R7C4 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R7C4 is **ink**.
180. **What if** VII R6C3 were ink?
    - VII: Still-life law at R6C3 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R6C2, R6C4, R7C3
    - ✗ VII: “Still-life law at R7C3 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R6C3 is **paper**.
181. **What if** VII R5C3 were paper?
    - VII: Row 5 holds exactly 5 living cells ⇒ **ink** R5C4
    - VII: Still-life law at R5C4 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R6C4
    - ✗ VII: “Still-life law at R6C4 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R5C3 is **ink**.
182. Still-life law at R6C4 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R6C4
183. Still-life law at R5C5 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R5C4
184. Still-life law at R4C5 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R3C4
185. Still-life law at R7C4 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R7C3
186. Still-life law at R6C2 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R6C2
187. Row 5 holds exactly 5 living cells ⇒ **paper** R5C1
188. Still-life law at R5C2 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R6C1
189. Row 7 holds exactly 5 living cells ⇒ **paper** R7C1
190. **What if** VII R1C5 were paper?
    - VII: Still-life law at R2C6 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R2C5
    - VII: Still-life law at R3C5 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R2C4
    - VII: Still-life law at R1C5 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R1C4
    - ✗ VII: “Column 4 holds exactly 4 living cells” can no longer be satisfied.

    So VII R1C5 is **ink**.
191. Still-life law at R1C6 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R2C5
192. **What if** VII R2C1 were paper?
    - VII: Row 2 holds exactly 4 living cells ⇒ **ink** R2C2, R2C3, R2C4
    - VII: Still-life law at R2C3 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R1C3, R1C4
    - ✗ VII: “Still-life law at R1C4 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R2C1 is **ink**.
193. **What if** VII R2C2 were paper?
    - VII: Row 2 holds exactly 4 living cells ⇒ **ink** R2C3, R2C4
    - VII: Still-life law at R2C4 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R1C3, R1C4
    - ✗ VII: “Still-life law at R1C4 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R2C2 is **ink**.
194. **What if** VII R3C2 were ink?
    - VII: Still-life law at R3C1 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R3C1
    - ✗ VII: “Still-life law at R4C1 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R3C2 is **paper**.
195. **What if** VII R3C3 were paper?
    - VII: Still-life law at R3C4 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R2C3
    - VII: Still-life law at R4C2 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R3C1
    - ✗ VII: “Still-life law at R3C2 (alive needs 2–3 neighbours; dead must not have exactly 3)” can no longer be satisfied.

    So VII R3C3 is **ink**.
196. Still-life law at R4C2 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R3C1
197. Still-life law at R2C2 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R1C1, R1C2, R1C3, R2C3
198. Still-life law at R3C4 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **ink** R2C4
199. Still-life law at R1C3 (alive needs 2–3 neighbours; dead must not have exactly 3) ⇒ **paper** R1C4

## III · Conch

200. **What if** III R6C2 were ink?
    - II: Column 8 is one unbroken drip from the top edge ⇒ **ink** R1C8
    - III: The growth law at R4C3 (from the three cells below it) ⇒ **paper** R5C3, R5C4
    - III: The growth law at R5C3 (from the three cells below it) ⇒ **ink** R6C4
    - ✗ III: “The growth law at R5C4 (from the three cells below it)” can no longer be satisfied.

    So III R6C2 is **paper**.

## II · Drip

201. Column 8 is one unbroken drip from the top edge ⇒ **paper** R3C8, R4C8, R5C8, R6C8, R7C8
202. Row 3 encloses exactly 3 dry cells between ink ⇒ **ink** R3C1 · **paper** R3C2, R3C3
203. Column 1 is one unbroken drip from the top edge ⇒ **ink** R1C1, R2C1
204. Column 2 is one unbroken drip from the top edge ⇒ **paper** R4C2, R5C2, R6C2, R7C2
205. Column 3 is one unbroken drip from the top edge ⇒ **paper** R4C3, R5C3, R6C3, R7C3
206. Row 7 encloses exactly 3 dry cells between ink ⇒ **ink** R7C1, R7C5
207. Column 1 is one unbroken drip from the top edge ⇒ **ink** R4C1, R5C1, R6C1
208. Column 5 is one unbroken drip from the top edge ⇒ **ink** R5C5, R6C5
209. Drips 5 and 6 are neighbours, so their lengths differ ⇒ **paper** R7C6
210. Row 7 encloses exactly 3 dry cells between ink ⇒ **paper** R7C7
211. Drips 6 and 7 are neighbours, so their lengths differ ⇒ **paper** R6C7

## I · Switchboard

212. Lamp R6C5 must end lit ⇒ **ink** R6C4

## III · Conch

213. The growth law at R6C3 (from the three cells below it) ⇒ **paper** R7C3, R7C4
214. The growth law at R6C2 (from the three cells below it) ⇒ **paper** R7C1

## II · Drip

215. Column 7 is one unbroken drip from the top edge ⇒ **paper** R4C7, R5C7
216. **What if** II R1C2 were paper?
    - I: Lamp R5C6 must end dark ⇒ **ink** R5C6
    - ✗ II: “Column 2 is one unbroken drip from the top edge” can no longer be satisfied.

    So II R1C2 is **ink**.

## I · Switchboard

217. Lamp R5C6 must end dark ⇒ **paper** R5C6
218. Lamp R4C6 must end dark ⇒ **paper** R3C6
219. Lamp R5C5 must end lit ⇒ **paper** R5C4
220. Lamp R6C4 must end dark ⇒ **paper** R6C3

## II · Drip

221. Drips 2 and 3 are neighbours, so their lengths differ ⇒ **ink** R2C3

## III · Conch

222. **What if** III R5C1 were paper?
    - II: Column 7 is one unbroken drip from the top edge ⇒ **paper** R2C7
    - II: Drips 7 and 8 are neighbours, so their lengths differ ⇒ **ink** R1C8
    - ✗ III: “The growth law at R5C2 (from the three cells below it)” can no longer be satisfied.

    So III R5C1 is **ink**.

## IV · Duel

223. **What if** III R2C7 were ink?
    - III: The growth law at R1C8 (from the three cells below it) ⇒ **paper** R2C8
    - III: The growth law at R2C7 (from the three cells below it) ⇒ **paper** R3C8
    - IV: Duel 1–6 had exactly one winner (R1C6 and R6C1 are opposites) ⇒ **ink** R1C6
    - IV: Duel 1–7 had exactly one winner (R1C7 and R7C1 are opposites) ⇒ **ink** R1C7
    - ✗ IV: “Duelist 1 won exactly 1” can no longer be satisfied.

    So III R2C7 is **paper**.

## III · Conch

224. **What if** III R3C8 were paper?
    - III: The growth law at R2C7 (from the three cells below it) ⇒ **ink** R3C7
    - III: The growth law at R3C8 (from the three cells below it) ⇒ **paper** R4C8
    - ✗ III: “The growth law at R3C7 (from the three cells below it)” can no longer be satisfied.

    So III R3C8 is **ink**.

## IV · Duel

225. Duel 1–7 had exactly one winner (R1C7 and R7C1 are opposites) ⇒ **paper** R1C7
226. Duelist 7 won exactly 2 ⇒ **paper** R7C2, R7C3, R7C4
227. Duel 2–7 had exactly one winner (R2C7 and R7C2 are opposites) ⇒ **ink** R2C7
228. Duel 3–7 had exactly one winner (R3C7 and R7C3 are opposites) ⇒ **ink** R3C7
229. Duel 4–7 had exactly one winner (R4C7 and R7C4 are opposites) ⇒ **ink** R4C7
230. Duelist 2 won exactly 3 ⇒ **paper** R2C3, R2C4, R2C6
231. Duel 2–3 had exactly one winner (R2C3 and R3C2 are opposites) ⇒ **ink** R3C2
232. Duel 2–4 had exactly one winner (R2C4 and R4C2 are opposites) ⇒ **ink** R4C2
233. Duel 2–6 had exactly one winner (R2C6 and R6C2 are opposites) ⇒ **ink** R6C2
234. Duelist 3 won exactly 4 ⇒ **paper** R3C6
235. Duel 3–6 had exactly one winner (R3C6 and R6C3 are opposites) ⇒ **ink** R6C3

## III · Conch

236. **What if** III R4C2 were ink?
    - III: The growth law at R4C2 (from the three cells below it) ⇒ **paper** R5C2, R5C3
    - III: The growth law at R4C3 (from the three cells below it) ⇒ **ink** R5C4
    - III: The growth law at R5C3 (from the three cells below it) ⇒ **paper** R6C4
    - III: The growth law at R4C5 (from the three cells below it) ⇒ **paper** R5C5
    - III: The growth law at R5C4 (from the three cells below it) ⇒ **ink** R6C5
    - ✗ III: “The growth law at R5C5 (from the three cells below it)” can no longer be satisfied.

    So III R4C2 is **paper**.
237. The growth law at R3C3 (from the three cells below it) ⇒ **ink** R3C3
238. The growth law at R2C3 (from the three cells below it) ⇒ **paper** R3C2
239. The growth law at R3C2 (from the three cells below it) ⇒ **ink** R4C1
240. **What if** III R5C7 were ink?
    - III: The growth law at R4C6 (from the three cells below it) ⇒ **ink** R5C5
    - III: The growth law at R4C7 (from the three cells below it) ⇒ **ink** R5C6
    - III: The growth law at R4C5 (from the three cells below it) ⇒ **paper** R5C4
    - III: The growth law at R5C4 (from the three cells below it) ⇒ **paper** R6C4, R6C5
    - III: The growth law at R5C5 (from the three cells below it) ⇒ **ink** R6C6
    - III: The growth law at R6C4 (from the three cells below it) ⇒ **paper** R7C5
    - III: The growth law at R6C5 (from the three cells below it) ⇒ **paper** R7C6
    - III: The growth law at R5C7 (from the three cells below it) ⇒ **paper** R6C7
    - III: The growth law at R6C6 (from the three cells below it) ⇒ **ink** R7C7
    - ✗ III: “The growth law at R6C7 (from the three cells below it)” can no longer be satisfied.

    So III R5C7 is **paper**.
241. **What if** III R6C6 were paper?
    - III: The growth law at R5C7 (from the three cells below it) ⇒ **paper** R6C7, R6C8
    - III: The growth law at R5C8 (from the three cells below it) ⇒ **ink** R5C8
    - III: The growth law at R6C8 (from the three cells below it) ⇒ **ink** R7C7
    - III: The growth law at R4C7 (from the three cells below it) ⇒ **ink** R5C6
    - III: The growth law at R6C6 (from the three cells below it) ⇒ **ink** R7C5
    - III: The growth law at R4C5 (from the three cells below it) ⇒ **paper** R5C4
    - III: The growth law at R5C6 (from the three cells below it) ⇒ **ink** R6C5
    - III: The growth law at R6C4 (from the three cells below it) ⇒ **ink** R6C4
    - ✗ III: “The growth law at R5C4 (from the three cells below it)” can no longer be satisfied.

    So III R6C6 is **ink**.
242. **What if** III R5C6 were ink?
    - III: The growth law at R4C7 (from the three cells below it) ⇒ **ink** R5C8
    - III: The growth law at R5C6 (from the three cells below it) ⇒ **paper** R6C5
    - III: The growth law at R5C8 (from the three cells below it) ⇒ **paper** R6C7
    - III: The growth law at R6C5 (from the three cells below it) ⇒ **paper** R7C5, R7C6
    - III: The growth law at R6C7 (from the three cells below it) ⇒ **paper** R7C7
    - ✗ III: “The growth law at R6C6 (from the three cells below it)” can no longer be satisfied.

    So III R5C6 is **paper**.
243. The growth law at R4C6 (from the three cells below it) ⇒ **paper** R5C5
244. The growth law at R4C5 (from the three cells below it) ⇒ **ink** R5C4
245. The growth law at R4C3 (from the three cells below it) ⇒ **paper** R5C2
246. The growth law at R4C2 (from the three cells below it) ⇒ **ink** R5C3
247. The growth law at R4C4 (from the three cells below it) ⇒ **paper** R4C4
248. The growth law at R3C5 (from the three cells below it) ⇒ **ink** R3C5
249. The growth law at R2C4 (from the three cells below it) ⇒ **paper** R2C4
250. The growth law at R1C5 (from the three cells below it) ⇒ **ink** R1C5
251. The growth law at R2C6 (from the three cells below it) ⇒ **paper** R2C6
252. The growth law at R1C6 (from the three cells below it) ⇒ **ink** R1C6
253. The growth law at R1C7 (from the three cells below it) ⇒ **ink** R2C8
254. The growth law at R2C8 (from the three cells below it) ⇒ **paper** R3C7
255. The growth law at R3C7 (from the three cells below it) ⇒ **paper** R4C8
256. The growth law at R3C8 (from the three cells below it) ⇒ **ink** R4C9
257. The growth law at R4C7 (from the three cells below it) ⇒ **paper** R5C8
258. The growth law at R4C8 (from the three cells below it) ⇒ **paper** R5C9
259. The growth law at R5C2 (from the three cells below it) ⇒ **paper** R6C1
260. The growth law at R5C3 (from the three cells below it) ⇒ **ink** R6C4
261. The growth law at R5C6 (from the three cells below it) ⇒ **ink** R6C5
262. The growth law at R5C8 (from the three cells below it) ⇒ **ink** R6C7
263. The growth law at R6C4 (from the three cells below it) ⇒ **ink** R7C5
264. The growth law at R6C6 (from the three cells below it) ⇒ **paper** R7C6, R7C7
265. The growth law at R6C7 (from the three cells below it) ⇒ **ink** R7C8
266. The growth law at R6C8 (from the three cells below it) ⇒ **ink** R6C8

## IV · Duel

267. Duel 1–6 had exactly one winner (R1C6 and R6C1 are opposites) ⇒ **paper** R1C6
268. Duelist 1 won exactly 1 ⇒ **ink** R1C4
269. Duel 1–4 had exactly one winner (R1C4 and R4C1 are opposites) ⇒ **paper** R4C1
270. Duelist 4 won exactly 3 ⇒ **ink** R4C6
271. Duel 4–6 had exactly one winner (R4C6 and R6C4 are opposites) ⇒ **paper** R6C4

## I · Switchboard

272. **What if** I R3C5 were paper?
    - I: Lamp R4C5 must end dark ⇒ **ink** R4C4
    - I: Lamp R5C4 must end lit ⇒ **paper** R5C3
    - I: Lamp R6C3 must end lit ⇒ **paper** R6C2
    - I: Lamp R6C1 must end dark ⇒ **paper** R5C1
    - I: Lamp R6C2 must end lit ⇒ **ink** R5C2
    - I: Lamp R5C2 must end lit ⇒ **paper** R4C2
    - I: Lamp R5C3 must end lit ⇒ **paper** R4C3
    - I: Lamp R4C3 must end lit ⇒ **paper** R3C3
    - I: Lamp R4C4 must end lit ⇒ **ink** R3C4
    - ✗ I: “Lamp R3C4 must end lit” can no longer be satisfied.

    So I R3C5 is **ink**.
273. Lamp R4C5 must end dark ⇒ **paper** R4C4
274. Lamp R5C4 must end lit ⇒ **ink** R5C3
275. Lamp R6C3 must end lit ⇒ **ink** R6C2
276. Lamp R6C1 must end dark ⇒ **ink** R5C1
277. Lamp R6C2 must end lit ⇒ **paper** R5C2
278. Lamp R5C1 must end lit ⇒ **paper** R4C1
279. Lamp R5C2 must end lit ⇒ **paper** R4C2
280. Lamp R4C1 must end lit ⇒ **paper** R3C1
281. Lamp R5C3 must end lit ⇒ **paper** R4C3
282. Lamp R4C2 must end dark ⇒ **paper** R3C2
283. Lamp R3C1 must end lit ⇒ **ink** R2C1
284. Lamp R4C3 must end lit ⇒ **paper** R3C3
285. Lamp R3C2 must end dark ⇒ **paper** R2C2
286. Lamp R2C1 must end lit ⇒ **paper** R1C1
287. Lamp R1C1 must end dark ⇒ **ink** R1C2
288. Lamp R2C2 must end dark ⇒ **paper** R2C3
289. Lamp R3C4 must end lit ⇒ **paper** R3C4
290. Lamp R3C5 must end dark ⇒ **paper** R2C5
291. Lamp R2C4 must end lit ⇒ **ink** R1C4
292. Lamp R1C3 must end lit ⇒ **ink** R1C3
293. Lamp R1C4 must end lit ⇒ **ink** R1C5
294. Lamp R2C5 must end lit ⇒ **ink** R2C6
295. Lamp R2C6 must end lit ⇒ **paper** R1C6
