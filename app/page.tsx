"use client";

import { FormEvent, useMemo, useState } from "react";

type Budget = "Low" | "Medium" | "High";
type Vibe = "Casual" | "Social" | "Cozy" | "Trendy";

type Friend = {
  id: string;
  name: string;
  dietaryPreference: string;
  birthday: string;
  neighborhood: string;
  budgetPreference: Budget;
};

type PlanInput = {
  friendIds: string[];
  time: string;
  cuisine: string;
  location: string;
  vibe: Vibe;
  budget: Budget;
};

type Restaurant = {
  name: string;
  cuisine: string;
  neighborhood: string;
  vibe: Vibe;
  budget: Budget;
  dietaryTags: string[];
};

type RankedRestaurant = Restaurant & {
  score: number;
  explanation: string;
};

const mockRestaurants: Restaurant[] = [
  {
    name: "Green Lantern Kitchen",
    cuisine: "Mediterranean",
    neighborhood: "Capitol Hill",
    vibe: "Cozy",
    budget: "Medium",
    dietaryTags: ["vegetarian", "vegan", "gluten-free"],
  },
  {
    name: "Spice Circuit",
    cuisine: "Indian",
    neighborhood: "Ballard",
    vibe: "Social",
    budget: "Low",
    dietaryTags: ["vegetarian", "halal"],
  },
  {
    name: "Dockside Noodles",
    cuisine: "Japanese",
    neighborhood: "Belltown",
    vibe: "Casual",
    budget: "Medium",
    dietaryTags: ["pescatarian", "gluten-free"],
  },
  {
    name: "Velvet Fork",
    cuisine: "New American",
    neighborhood: "Fremont",
    vibe: "Trendy",
    budget: "High",
    dietaryTags: ["vegetarian", "dairy-free"],
  },
  {
    name: "Sunset Tacos",
    cuisine: "Mexican",
    neighborhood: "Capitol Hill",
    vibe: "Social",
    budget: "Low",
    dietaryTags: ["vegetarian", "vegan"],
  },
];

const startingFriends: Friend[] = [
  {
    id: "f-1",
    name: "Maya",
    dietaryPreference: "vegetarian",
    birthday: "1995-08-14",
    neighborhood: "Capitol Hill",
    budgetPreference: "Medium",
  },
  {
    id: "f-2",
    name: "Andre",
    dietaryPreference: "gluten-free",
    birthday: "1992-02-03",
    neighborhood: "Ballard",
    budgetPreference: "Low",
  },
];

const budgetOrder: Budget[] = ["Low", "Medium", "High"];

function budgetDistance(a: Budget, b: Budget) {
  return Math.abs(budgetOrder.indexOf(a) - budgetOrder.indexOf(b));
}

function birthdaySoonScore(date: string) {
  const today = new Date();
  const bday = new Date(date);
  const next = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
  if (next < today) {
    next.setFullYear(next.getFullYear() + 1);
  }
  const daysAway = Math.ceil((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return daysAway <= 30 ? 10 : daysAway <= 60 ? 5 : 0;
}

function rankRestaurants(plan: PlanInput, friends: Friend[]): RankedRestaurant[] {
  const selectedFriends = friends.filter((friend) => plan.friendIds.includes(friend.id));

  return mockRestaurants
    .map((restaurant) => {
      let score = 0;
      const reasons: string[] = [];

      if (restaurant.cuisine.toLowerCase() === plan.cuisine.toLowerCase()) {
        score += 25;
        reasons.push(`matches your requested ${plan.cuisine} cuisine`);
      }

      if (restaurant.neighborhood.toLowerCase() === plan.location.toLowerCase()) {
        score += 20;
        reasons.push(`is in ${plan.location}`);
      }

      if (restaurant.vibe === plan.vibe) {
        score += 15;
        reasons.push(`fits the ${plan.vibe.toLowerCase()} vibe`);
      }

      const planBudgetGap = budgetDistance(restaurant.budget, plan.budget);
      score += Math.max(0, 15 - planBudgetGap * 7);
      if (planBudgetGap === 0) {
        reasons.push(`aligns with your ${plan.budget.toLowerCase()} budget`);
      }

      for (const friend of selectedFriends) {
        if (restaurant.dietaryTags.includes(friend.dietaryPreference.toLowerCase())) {
          score += 12;
          reasons.push(`supports ${friend.name}'s ${friend.dietaryPreference} preference`);
        }

        if (friend.neighborhood.toLowerCase() === restaurant.neighborhood.toLowerCase()) {
          score += 8;
          reasons.push(`is close to ${friend.name} in ${friend.neighborhood}`);
        }

        const friendBudgetGap = budgetDistance(restaurant.budget, friend.budgetPreference);
        score += Math.max(0, 8 - friendBudgetGap * 4);

        const birthdayScore = birthdaySoonScore(friend.birthday);
        if (birthdayScore > 0) {
          score += birthdayScore;
          reasons.push(`${friend.name}'s birthday is coming up`);
        }
      }

      return {
        ...restaurant,
        score,
        explanation: reasons.slice(0, 3).join(", "),
      };
    })
    .sort((a, b) => b.score - a.score);
}

export default function Home() {
  const [friends, setFriends] = useState<Friend[]>(startingFriends);
  const [newFriend, setNewFriend] = useState<Omit<Friend, "id">>({
    name: "",
    dietaryPreference: "",
    birthday: "",
    neighborhood: "",
    budgetPreference: "Medium",
  });

  const [plan, setPlan] = useState<PlanInput>({
    friendIds: [],
    time: "",
    cuisine: "",
    location: "",
    vibe: "Casual",
    budget: "Medium",
  });

  const [showResults, setShowResults] = useState(false);

  const rankedRestaurants = useMemo(
    () => (showResults ? rankRestaurants(plan, friends) : []),
    [showResults, plan, friends],
  );

  const addFriend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newFriend.name || !newFriend.dietaryPreference || !newFriend.birthday || !newFriend.neighborhood) {
      return;
    }

    setFriends((existing) => [
      ...existing,
      {
        id: crypto.randomUUID(),
        ...newFriend,
      },
    ]);

    setNewFriend({
      name: "",
      dietaryPreference: "",
      birthday: "",
      neighborhood: "",
      budgetPreference: "Medium",
    });
  };

  const toggleFriend = (friendId: string) => {
    setPlan((existing) => {
      const isSelected = existing.friendIds.includes(friendId);
      return {
        ...existing,
        friendIds: isSelected
          ? existing.friendIds.filter((id) => id !== friendId)
          : [...existing.friendIds, friendId],
      };
    });
  };

  const submitPlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowResults(true);
  };

  return (
    <main className="page">
      <h1>let&apos;s ketchup</h1>
      <p className="subtitle">Build your crew, create a plan, and get ranked restaurant ideas.</p>

      <section className="panel">
        <h2>Add friend</h2>
        <form className="grid" onSubmit={addFriend}>
          <input
            value={newFriend.name}
            onChange={(event) => setNewFriend((current) => ({ ...current, name: event.target.value }))}
            placeholder="Name"
            required
          />
          <input
            value={newFriend.dietaryPreference}
            onChange={(event) =>
              setNewFriend((current) => ({ ...current, dietaryPreference: event.target.value }))
            }
            placeholder="Dietary preference (e.g., vegan)"
            required
          />
          <input
            type="date"
            value={newFriend.birthday}
            onChange={(event) => setNewFriend((current) => ({ ...current, birthday: event.target.value }))}
            required
          />
          <input
            value={newFriend.neighborhood}
            onChange={(event) => setNewFriend((current) => ({ ...current, neighborhood: event.target.value }))}
            placeholder="Neighborhood"
            required
          />
          <select
            value={newFriend.budgetPreference}
            onChange={(event) =>
              setNewFriend((current) => ({ ...current, budgetPreference: event.target.value as Budget }))
            }
          >
            {budgetOrder.map((budget) => (
              <option key={budget} value={budget}>
                {budget}
              </option>
            ))}
          </select>
          <button type="submit">Create friend</button>
        </form>

        <ul className="friendList">
          {friends.map((friend) => (
            <li key={friend.id}>
              <strong>{friend.name}</strong> · {friend.dietaryPreference} · birthday {friend.birthday} ·{" "}
              {friend.neighborhood} · {friend.budgetPreference}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>Plan details</h2>
        <form className="grid" onSubmit={submitPlan}>
          <fieldset>
            <legend>Select friends</legend>
            <div className="chips">
              {friends.map((friend) => (
                <label key={friend.id} className="chip">
                  <input
                    type="checkbox"
                    checked={plan.friendIds.includes(friend.id)}
                    onChange={() => toggleFriend(friend.id)}
                  />
                  {friend.name}
                </label>
              ))}
            </div>
          </fieldset>

          <input
            type="datetime-local"
            value={plan.time}
            onChange={(event) => setPlan((current) => ({ ...current, time: event.target.value }))}
            required
          />
          <input
            value={plan.cuisine}
            onChange={(event) => setPlan((current) => ({ ...current, cuisine: event.target.value }))}
            placeholder="Cuisine"
            required
          />
          <input
            value={plan.location}
            onChange={(event) => setPlan((current) => ({ ...current, location: event.target.value }))}
            placeholder="Location / neighborhood"
            required
          />
          <select
            value={plan.vibe}
            onChange={(event) => setPlan((current) => ({ ...current, vibe: event.target.value as Vibe }))}
          >
            <option value="Casual">Casual</option>
            <option value="Social">Social</option>
            <option value="Cozy">Cozy</option>
            <option value="Trendy">Trendy</option>
          </select>
          <select
            value={plan.budget}
            onChange={(event) => setPlan((current) => ({ ...current, budget: event.target.value as Budget }))}
          >
            {budgetOrder.map((budget) => (
              <option key={budget} value={budget}>
                {budget}
              </option>
            ))}
          </select>

          <button type="submit">Get recommendations</button>
        </form>
      </section>

      {showResults && (
        <section className="panel">
          <h2>Ranked recommendations</h2>
          <ol className="recommendations">
            {rankedRestaurants.map((restaurant) => (
              <li key={restaurant.name}>
                <div>
                  <strong>{restaurant.name}</strong> <span>({restaurant.score} pts)</span>
                </div>
                <p>
                  {restaurant.cuisine} · {restaurant.neighborhood} · {restaurant.vibe} · {restaurant.budget}
                </p>
                <p className="explain">Why it ranks: {restaurant.explanation || "solid overall fit"}.</p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
