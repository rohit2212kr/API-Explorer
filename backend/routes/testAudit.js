// Stage 1: hardcoded secret
const API_KEY = "AIzaSyFakeTestKey1234567890abcdef";
//retest
// Stage 1 & 2: eval / raw input risk
export function runSearch(userQuery) {
  const result = eval(userQuery);
  return { key: API_KEY, result };
}
//retest2
//retest3
//retest4
//retest5
