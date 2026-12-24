import unittest
import analyze

class AnalysisTests(unittest.TestCase):
    def setUp(self):
        self.rows = analyze.load_rows()
        self.complete = [r for r in self.rows if all(r[k] is not None for k in analyze.FEATURES)]

    def test_source_and_missing_values(self):
        self.assertEqual(len(self.rows), 344)
        self.assertEqual(len(self.complete), 342)

    def test_split_is_repeatable_and_disjoint(self):
        train, test = analyze.split_by_species(self.complete)
        train2, test2 = analyze.split_by_species(self.complete)
        self.assertEqual((train, test), (train2, test2))
        self.assertFalse({id(r) for r in train} & {id(r) for r in test})
        self.assertEqual(len(train) + len(test), len(self.complete))

    def test_confusion_matrix_accounts_for_holdout(self):
        result = analyze.evaluate(self.rows)
        self.assertEqual(sum(sum(row.values()) for row in result["matrix"].values()), result["test"])
        self.assertGreaterEqual(result["accuracy"], 0)
        self.assertLessEqual(result["accuracy"], 1)
        self.assertEqual(result["excluded"], 2)

if __name__ == "__main__":
    unittest.main()
