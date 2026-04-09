<template>
  <ion-page>
    <ion-content class="ion-padding">

      <h1>📡 রিয়েলটাইম ইভেন্ট টেস্ট</h1>

      <!-- Status -->
      <div style="margin: 20px 0; padding: 15px; border: 2px solid green; border-radius: 10px; background: #e8f5e9;">
        <h2 style="color: green;">✅ কানেক্টেড!</h2>
        <p>Socket ID: {{ socketId }}</p>
        <p>Channel: {{ channelName }}</p>
      </div>

      <!-- Test Buttons -->
      <ion-button @click="triggerEventFromLaravel" expand="block" color="success">
        Laravel থেকে ইভেন্ট পাঠান
      </ion-button>

      <ion-button @click="checkSubscription" expand="block" color="warning">
        Subscription চেক করুন
      </ion-button>

      <!-- Events List -->
      <div style="margin-top: 30px;">
        <h2>পাওয়া ইভেন্টগুলো ({{ events.length }})</h2>

        <div v-if="events.length === 0" style="padding: 20px; border-radius: 10px;">
          <p>⚠️ এখনো কোনো ইভেন্ট পাওয়া যায়নি</p>
          <p>উপরে বাটনে ক্লিক করুন</p>
        </div>

        <ion-list v-else>
          <ion-item v-for="(event, index) in events" :key="index">
            <ion-label>
              <h3>{{ event.message }}</h3>
              <p>ID: {{ event.id }} | Amount: {{ event.amount }}</p>
              <p>Time: {{ event.time }}</p>
              <p>Type: {{ event.type }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
      </div>

      <!-- Debug Info -->
      <div style="margin-top: 30px; padding: 15px;  border-radius: 10px;">
        <h3>ডিবাগ তথ্য</h3>
        <button @click="showDebugInfo" style="padding: 10px;  color: white; border: none; border-radius: 5px;">
          Debug Info দেখুন
        </button>
        <pre v-if="debugInfo" style=" padding: 10px; border-radius: 5px; overflow-x: auto;">
{{ debugInfo }}
        </pre>
      </div>

    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { IonPage, IonContent, IonButton, IonList, IonItem, IonLabel } from '@ionic/vue';
import axios from 'axios';

// Variables
const socketId = ref('');
const channelName = ref('public-test-channel');
const events = ref([]);
const debugInfo = ref('');
const pusherInstance = ref(null);

// Pusher Setup
const setupPusher = () => {
  if (!window.Pusher) {
    console.error('Pusher library not loaded');
    return;
  }

  // Pusher configuration
  pusherInstance.value = new window.Pusher('test_key_12345', {
    wsHost: '192.168.0.108',
    wsPort: 8080,
    wssPort: 8080,
    forceTLS: false,
    enabledTransports: ['ws', 'wss'],
    disableStats: true,
    cluster: '',
  });

  // Connection events
  pusherInstance.value.connection.bind('connected', () => {
    socketId.value = pusherInstance.value.connection.socket_id;
    console.log('✅ Connected with Socket ID:', socketId.value);

    // Subscribe to channel
    subscribeToChannel();
  });

  pusherInstance.value.connection.bind('error', (error) => {
    console.error('Pusher error:', error);
  });
};

// Subscribe to channel
const subscribeToChannel = () => {
  try {
    const channel = pusherInstance.value.subscribe('public-test-channel');

    // Channel subscription events
    channel.bind('pusher:subscription_succeeded', () => {
      console.log('✅ Successfully subscribed to channel: public-test-channel');
      channelName.value = 'public-test-channel (Subscribed)';
    });

    channel.bind('pusher:subscription_error', (error) => {
      console.error('❌ Subscription error:', error);
    });

    // 🔴 IMPORTANT: Laravel event listen
    // Method 1: Using broadcastAs() name
    channel.bind('test.event', (data) => {
      console.log('📡 Event received (method 1):', data);
      addEvent(data);
    });

    // Method 2: Using Laravel Echo style (with dot notation)
    channel.bind('.test.event', (data) => {
      console.log('📡 Event received (method 2):', data);
      addEvent(data);
    });

    // Method 3: Wildcard binding (all events)
    channel.bind('*', (eventName, data) => {
      console.log(`📡 Wildcard event [${eventName}]:`, data);
      if (eventName === 'test.event') {
        addEvent(data);
      }
    });

  } catch (error) {
    console.error('Subscription error:', error);
  }
};

// Add event to list
const addEvent = (data) => {
  events.value.unshift({
    id: data.id,
    message: data.message,
    amount: data.amount,
    time: data.time,
    type: data.type,
    receivedAt: new Date().toLocaleTimeString()
  });

  // Keep only last 10 events
  if (events.value.length > 10) {
    events.value = events.value.slice(0, 10);
  }

  // Show alert
  alert(`নতুন ইভেন্ট: ${data.message}`);
};

// Trigger event from Laravel
const triggerEventFromLaravel = async () => {
  try {
    console.log('Triggering event from Laravel...');

    const response = await axios.get('http://192.168.0.108:8000/test-socket');

    console.log('Laravel response:', response.data);

    if (response.data.success) {
      alert('✅ ইভেন্ট পাঠানো হয়েছে!');
    } else {
      alert('❌ ইভেন্ট পাঠানো যায়নি: ' + response.data.message);
    }

  } catch (error) {
    console.error('Error triggering event:', error);
    alert('❌ Error: ' + error.message);
  }
};

// Check subscription
const checkSubscription = () => {
  if (!pusherInstance.value) {
    alert('Pusher not initialized');
    return;
  }

  const channel = pusherInstance.value.channel('public-test-channel');

  if (channel) {
    debugInfo.value = JSON.stringify({
      channelName: channel.name,
      subscribed: channel.subscribed,
      subscriptionPending: channel.subscriptionPending,
      subscriptionCancelled: channel.subscriptionCancelled,
      allChannels: Object.keys(pusherInstance.value.channels.channels)
    }, null, 2);

    alert('Channel exists and subscribed: ' + channel.subscribed);
  } else {
    alert('Channel not found!');
  }
};

// Show debug info
const showDebugInfo = () => {
  if (!pusherInstance.value) {
    debugInfo.value = 'Pusher not initialized';
    return;
  }

  const channels = pusherInstance.value.channels;

  debugInfo.value = JSON.stringify({
    connectionState: pusherInstance.value.connection.state,
    socketId: pusherInstance.value.connection.socket_id,
    allChannels: Object.keys(channels.channels),
    connection: {
      wsHost: pusherInstance.value.config.wsHost,
      wsPort: pusherInstance.value.config.wsPort,
      key: pusherInstance.value.config.key
    }
  }, null, 2);
};

// Initialize on mount
onMounted(() => {
  // Load Pusher if not loaded
  if (!window.Pusher) {
    const script = document.createElement('script');
    script.src = 'https://js.pusher.com/8.2.0/pusher.min.js';
    script.onload = () => {
      console.log('Pusher loaded, setting up...');
      setupPusher();
    };
    document.head.appendChild(script);
  } else {
    console.log('Pusher already loaded');
    setupPusher();
  }
});
</script>