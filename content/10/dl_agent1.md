---
title: "Can a Neural network learn to hit the cue ball head on?"
date: "2026-12-01"
main: false
published: true
parent: content/10/main.md
---
As the title suggests, the point of this is mini side quest is very simple. Can a neural network learn in which angle to hit the cue ball in order to hit the red ball head on. 

The setup is : Generate 1000 random positions for the red ball and the cue ball. 


```
for i in range(1000):
    cue_x = random.uniform(baize.R, baize.L - baize.R)
    cue_y = random.uniform(baize.R, baize.W - baize.R)
    red_x = random.uniform(baize.R, baize.L - baize.R)
    red_y = random.uniform(baize.R, baize.W - baize.R)
```

Then, train-test splits : 
```
train_size = int(0.8 * len(X))

train_X = X[:train_size]
train_y = y[:train_size]
test_X = X[train_size:]
test_y = y[train_size:]
```

Network initialization : 

_Note :_ In the first attempt, I built the network to predict the angle of striking directly and it exposed a huge issue in that design choice. Lets say my model predicts the angle is 360 degrees and the GT is 0 degrees. Technically, the error should be zero. But MSE makes the error make chaotic. 

So, when I though about it.. I would be needing values which stay within a range in the interval 0 to 360 degrees to ensure the loss makes sense and the values wont change as long as the angle in the coordinate system is the same. Clearly, the values are sin and cos. So, modified the network to output the sin and cos of the angles and not the angle itself. 

```
class Network(nn.Module):
    def __init__(self):
        super().__init__()
        self.layer1 = nn.Linear(4, 128)
        self.layer2 = nn.Linear(128, 256)
        self.layer3 = nn.Linear(256, 128)
        self.layer4 = nn.Linear(128, 2)

    def forward(self, x):
        x = torch.relu(self.layer1(x))
        x = torch.relu(self.layer2(x))
        x = torch.relu(self.layer3(x))
        return self.layer4(x)

shot_net = Network()
optimizer = torch.optim.Adam(shot_net.parameters(), lr=1e-3)
```

Training : 

```
for epoch in range(num_epochs):
    shot_net.train()
    optimizer.zero_grad()
    outputs = shot_net(train_X)
    loss = nn.MSELoss()(outputs, train_y)
    loss.backward()
    optimizer.step()

    if (epoch + 1) % 10 == 0:
        print(f'Epoch [{epoch + 1}/{num_epochs}], Loss: {loss.item():.4f}')
```

Testing the trained model on unseen positions and some of the examples are : 

Example 1 :![Break shot](/content/10/shot_02.gif) 
Example 2 : ![Cue view](/content/10/shot_03.gif) 
Example 3 : ![Table HUD](/content/10/shot_04.gif)
