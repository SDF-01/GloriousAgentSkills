---
name: gas-code-string-algorithms
description: Use for /gas-code-string-algorithms. Use when the hot data is text or bytes and the operation is search, a pattern, an edit distance, or a suffix query.
---

# String algorithms

String work is a specific set of algorithms: search, longest common structure, suffix structures, and parsing. A regex is a program. Know whether it is linear. Measure on the real alphabet and the real lengths. A benchmark on ASCII can hide a quadratic regex on the input you will actually see.

## Measure first

1. Name the operation: find, count, edit distance, longest common substring, tokenize, or a suffix query.
2. Time it against length N and pattern length M, not only against N (`gas-code-complexity-audit`). A quadratic regex is a function of both.
3. Include adversarial inputs: long runs of one character, almost-matches, and the empty pattern. These are where naive codes go quadratic.
4. Record encoding. UTF-8 bytes and Unicode code points are different lengths. The algorithm must say which it walks.
5. Compare to the standard library. Leave it when the measured lengths justify a specialized structure.

## Techniques

- **Single pattern.** Knuth-Morris-Pratt or the library's search. Boyer-Moore and its variants win on natural language and lose on small alphabets if you implemented them wrong. Measure.
- **Many patterns.** Aho-Corasick. A loop of searches is M times the work.
- **Regex.** A backtracking engine can be exponential. If the pattern is untrusted, use a linear engine or a timeout. If the profile is the regex, the pattern is the bug, not the text.
- **Suffix array or FM-index.** When you query many patterns against a fixed text. The build cost is amortized only if the text is fixed. Burrows-Wheeler is the transform, not a search by itself.
- **Edit distance.** Classic DP is O(NM). Banded or diagonal methods when the distance is small and you can prove the band contains the answer. Do not band a comparison that might be far.
- **Unicode.** Normalize before you compare, or document that you compare bytes. Combining characters and case folding change equality.

## Worked pass

```text
N=1e6, M=32, alphabet=DNA
std search: 4 ms
your KMP: 5 ms
regex with backtracking on aaaaa...ab : 2 s
```

The regex is the bug. Replace it with a literal search or a linear engine. If you build a suffix array, time the build separately from the query and say how many queries amortize it.

## Pitfalls

- A backtracking regex on untrusted input. That is an availability bug, not only a slow function.
- A suffix structure rebuilt on every query.
- Byte indexes used as character indexes in UTF-8.
- Edit distance on megabyte strings via the textbook table, which is also a memory bug.
- Case folding that depends on the process locale.

## Pair with

`gas-code-complexity-audit`, `gas-code-fuzzing`, `gas-code-benchmarking`

## Checklist

- [ ] The operation and the alphabet or encoding are stated
- [ ] Times versus N and M are measured, including an adversarial input
- [ ] The standard library was the baseline
- [ ] A regex, if it remains, is linear or sandboxed
- [ ] Build cost and query cost are separate for an index

## Sources

- [Knuth, Morris, Pratt, Fast Pattern Matching in Strings](https://doi.org/10.1137/0206024). SIAM Journal on Computing 1977. KMP.
- [Aho and Corasick, Efficient String Matching](https://doi.org/10.1145/360825.360855). CACM 1975. The multi-pattern automaton.
- [Gusfield, Algorithms on Strings, Trees, and Sequences](https://doi.org/10.1017/CBO9780511574931). Cambridge. Suffix trees, alignment, and the dynamic programs.
- [Unicode standard](https://www.unicode.org/versions/latest/). Code points, encoding, and normalization. The version you depend on should be the one you read.
