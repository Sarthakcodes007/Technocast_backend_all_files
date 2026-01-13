def rank_companies(companies):
    return sorted(companies, key=lambda x: x.match_score, reverse=True)
